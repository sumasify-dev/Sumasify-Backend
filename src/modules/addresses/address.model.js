import prisma from "../../config/prisma.js";

export const findAddressesByUserId = (userId) => {
  return prisma.address.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

export const findAddressByIdAndUserId = (addressId, userId) => {
  return prisma.address.findFirst({
    where: {
      id: addressId,
      userId,
    },
  });
};

export const createAddress = (data) => {
  return prisma.address.create({
    data,
  });
};

export const updateAddress = (addressId, userId, data) => {
  return prisma.address.updateMany({
    where: {
      id: addressId,
      userId,
    },
    data,
  });
};

export const addressTransaction = (callback) => {
  return prisma.$transaction(callback);
};