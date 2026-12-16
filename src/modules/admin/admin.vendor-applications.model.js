import prisma from "../../config/prisma.js";

export async function findVendorApplications({
  status,
  skip,
  take,
}) {
  return prisma.vendorApplication.findMany({
    where: status ? { status } : {},
    skip,
    take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
    },
  });
}

export async function countVendorApplications({ status }) {
  return prisma.vendorApplication.count({
    where: status ? { status } : {},
  });
}

export async function findVendorApplicationById(id, db = prisma) {
  return db.vendorApplication.findUnique({
    where: { id },
  });
}

export async function findVendorBySlug(slug, db = prisma) {
  return db.vendor.findUnique({
    where: { slug },
  });
}

export async function createVendor(data, db = prisma) {
  return db.vendor.create({
    data,
  });
}

export async function createAdminAuditLog(data, db = prisma) {
  return db.adminAuditLog.create({
    data,
  });
}

export async function claimVendorApplication(id, data, db = prisma) {
  return db.vendorApplication.updateMany({
    where: {
      id,
      status: "PENDING",
    },
    data,
  });
}