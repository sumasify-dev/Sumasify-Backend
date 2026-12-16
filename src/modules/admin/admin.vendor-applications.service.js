
import prisma from "../../config/prisma.js";
import { AppError } from "../../middleware/utils/AppError.js";
import {
  findVendorApplications,
  countVendorApplications,
  findVendorApplicationById,
  findVendorBySlug,
  createVendor,
  claimVendorApplication,
  createAdminAuditLog,
} from "./admin.vendor-applications.model.js";

const MAX_SLUG_RETRIES = 5;

// Check whether Prisma rejected a vendor creation because its slug
// violated the database's unique constraint.
function isSlugUniqueConstraintError(error) {
  if (error?.code !== "P2002") {
    return false;
  }

  const target = error.meta?.target;

  if (!target) {
    return false;
  }

  const targetDescription = Array.isArray(target)
    ? target.join(" ")
    : String(target);

  return targetDescription.toLowerCase().includes("slug");
}

// Generate a URL-friendly slug from a business name.
function generateSlug(businessName) {
  return businessName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Generate a unique slug by appending a numeric suffix when necessary.
async function generateUniqueSlug(businessName, db) {
  const baseSlug = generateSlug(businessName);

  if (!baseSlug) {
    throw new AppError(
      "A valid business name is required to generate a vendor slug.",
      400,
      "INVALID_BUSINESS_NAME",
    );
  }

  let slug = baseSlug;
  let suffix = 1;

  while (await findVendorBySlug(slug, db)) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}

// Retrieve paginated vendor applications.
export async function getVendorApplications({
  status,
  page,
  pagesize,
}) {
  const skip = (page - 1) * pagesize;

  const [applications, total] = await Promise.all([
    findVendorApplications({
      status,
      skip,
      take: pagesize,
    }),

    countVendorApplications({ status }),
  ]);

  return {
    applications,
    pagination: {
      page,
      pagesize,
      total,
      totalpages: Math.ceil(total / pagesize),
    },
  };
}

// Approve or reject a vendor application.
export async function reviewVendorApplication({
  id,
  adminUserId,
  decision,
  rejectionreason,
}) {
  if (!["approved", "rejected"].includes(decision)) {
    throw new AppError(
      "Invalid application review decision.",
      400,
      "INVALID_DECISION",
    );
  }

  for (let attempt = 1; attempt <= MAX_SLUG_RETRIES; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const application = await findVendorApplicationById(id, tx);

        if (!application) {
          throw new AppError(
            "Vendor application not found.",
            404,
            "VENDOR_APPLICATION_NOT_FOUND",
          );
        }

        const now = new Date();

        const newStatus =
          decision === "approved" ? "APPROVED" : "REJECTED";

        // Atomically claim the application.
        const claim = await claimVendorApplication(
          id,
          {
            status: newStatus,
            reviewedById: adminUserId,
            reviewedAt: now,
            rejectionReason:
              decision === "rejected" ? rejectionreason : null,
          },
          tx,
        );

        if (claim.count !== 1) {
          throw new AppError(
            "This vendor application has already been reviewed or is no longer pending.",
            409,
            "INVALID_APPLICATION_STATE",
          );
        }

        if (decision === "approved") {
          const slug = await generateUniqueSlug(
            application.businessName,
            tx,
          );

          const vendor = await createVendor(
            {
              userId: application.userId,
              businessName: application.businessName,
              slug,
              contactPhone: application.contactPhone,
              status: "ACTIVE",
            },
            tx,
          );

          await createAdminAuditLog(
            {
              adminUserId,
              action: "VENDOR_APPLICATION_APPROVED",
              entityType: "VENDOR_APPLICATION",
              entityId: id,
              before: {
                status: application.status,
              },
              after: {
                status: "APPROVED",
                vendorId: vendor.id,
                vendorSlug: vendor.slug,
              },
            },
            tx,
          );

          const updatedApplication =
            await findVendorApplicationById(id, tx);

          return {
            application: updatedApplication,
            vendor,
          };
        }

        // Rejection does not create a vendor.
        await createAdminAuditLog(
          {
            adminUserId,
            action: "VENDOR_APPLICATION_REJECTED",
            entityType: "VENDOR_APPLICATION",
            entityId: id,
            before: {
              status: application.status,
            },
            after: {
              status: "REJECTED",
              rejectionReason: rejectionreason,
            },
          },
          tx,
        );

        const updatedApplication =
          await findVendorApplicationById(id, tx);

        return {
          application: updatedApplication,
        };
      });
    } catch (error) {
      // Retry only when the vendor slug caused the unique constraint error.
      if (
        isSlugUniqueConstraintError(error) &&
        attempt < MAX_SLUG_RETRIES
      ) {
        continue;
      }

      if (isSlugUniqueConstraintError(error)) {
        throw new AppError(
          "Unable to generate a unique vendor slug. Please try again.",
          409,
          "SLUG_GENERATION_CONFLICT",
        );
      }

      throw error;
    }
  }
}
