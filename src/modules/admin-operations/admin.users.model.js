import prisma from "../../config/prisma.js";

export async function findAdminUsers({
  status,
  role,
  search,
  skip,
  take,
}) {
  const where = {
    ...(status && { accountStatus: status }),
    ...(role && { role }),
    ...(search && {
      OR: [
        {
          fullName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
      ],
    }),
  };

  return prisma.user.findMany({
    where,
    skip,
    take,
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneE164: true,
      role: true,
      adminRole: true,
      accountStatus: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function countAdminUsers({
  status,
  role,
  search,
}) {
  return prisma.user.count({
    where: {
      ...(status && { accountStatus: status }),
      ...(role && { role }),
      ...(search && {
        OR: [
          {
            fullName: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),
    },
  });
}

export async function findAdminUserById(id, db = prisma) {
  return db.user.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneE164: true,
      role: true,
      adminRole: true,
      accountStatus: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function countActiveAdmins(db = prisma) {
  return db.user.count({
    where: {
      role: "ADMIN",
      accountStatus: "ACTIVE",
    },
  });
}

export async function updateAdminUser(id, data, db = prisma) {
  return db.user.update({
    where: { id },
    data,
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneE164: true,
      role: true,
      adminRole: true,
      accountStatus: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function createAdminAuditLog(data, db = prisma) {
  return db.adminAuditLog.create({
    data,
  });
}