import prisma from "../../config/prisma.js";
import { AppError } from "../../middleware/utils/AppError.js";

import {
  findAdminUsers,
  countAdminUsers,
  findAdminUserById,
  countActiveAdmins,
  updateAdminUser,
  createAdminAuditLog,
} from "./admin.users.model.js";

export async function getAdminUsers({
  status,
  role,
  search,
  page,
  pagesize,
}) {
  const skip = (page - 1) * pagesize;

  const [users, total] = await Promise.all([
    findAdminUsers({
      status,
      role,
      search,
      skip,
      take: pagesize,
    }),
    countAdminUsers({
      status,
      role,
      search,
    }),
  ]);

  return {
    users,
    pagination: {
      page,
      pagesize,
      total,
      totalPages: Math.ceil(total / pagesize),
    },
  };
}

export async function getAdminUserById(userid) {
  const user = await findAdminUserById(userid);

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  return user;
}

export async function updateAdminUserAccountStatus({
  userid,
  adminUserId,
  accountstatus,
}) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const existingUser = await findAdminUserById(userid, tx);

        if (!existingUser) {
          throw new AppError(
            "User not found.",
            404,
            "USER_NOT_FOUND"
          );
        }

        if (
          userid === adminUserId &&
          accountstatus === "DEACTIVATED"
        ) {
          throw new AppError(
            "You cannot deactivate your own admin account.",
            403,
            "SELF_DEACTIVATION_FORBIDDEN"
          );
        }

        if (existingUser.accountStatus === accountstatus) {
          return existingUser;
        }

        if (
          existingUser.role === "ADMIN" &&
          existingUser.accountStatus === "ACTIVE" &&
          accountstatus !== "ACTIVE"
        ) {
          const activeAdminCount = await countActiveAdmins(tx);

          if (activeAdminCount <= 1) {
            throw new AppError(
              "The platform must retain at least one active admin.",
              409,
              "MINIMUM_ACTIVE_ADMIN_REQUIRED"
            );
          }
        }

        const updatedUser = await updateAdminUser(
          userid,
          { accountStatus: accountstatus },
          tx
        );

        await createAdminAuditLog(
          {
            adminUserId,
            action: "ADMIN_USER_ACCOUNT_STATUS_UPDATED",
            entityType: "USER",
            entityId: userid,
            before: {
              accountStatus: existingUser.accountStatus,
            },
            after: {
              accountStatus: updatedUser.accountStatus,
            },
          },
          tx
        );

        return updatedUser;
      },
      {
        isolationLevel: "Serializable",
      }
    );
  } catch (error) {
    if (error.code === "P2034") {
      throw new AppError(
        "A concurrent admin update occurred. Please retry.",
        409,
        "CONCURRENT_ADMIN_UPDATE"
      );
    }

    throw error;
  }
}