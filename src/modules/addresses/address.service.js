import { AppError } from "../../middleware/utils/AppError.js";
import {
  findAddressesByUserId,
  findAddressByIdAndUserId,
  updateAddress,
  addressTransaction,
} from "./address.model.js";

export const getBuyerAddresses = async (userId) => {
  return findAddressesByUserId(userId);
};

export const getBuyerAddress = async (addressId, userId) => {
  const address = await findAddressByIdAndUserId(addressId, userId);

  if (!address) {
    throw new AppError("Address not found.", 404);
  }

  return address;
};

export const addBuyerAddress = async (userId, data) => {
  return addressTransaction(async (tx) => {
    const addressCount = await tx.address.count({
      where: { userId },
    });

    return tx.address.create({
      data: {
        ...data,
        userId,
        isDefault: addressCount === 0,
      },
    });
  });
};

export const editBuyerAddress = async (addressId, userId, data) => {
  await getBuyerAddress(addressId, userId);

  await updateAddress(addressId, userId, data);

  return getBuyerAddress(addressId, userId);
};

export const removeBuyerAddress = async (addressId, userId) => {
  return addressTransaction(async (tx) => {
    const address = await tx.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!address) {
      throw new AppError("Address not found.", 404);
    }

    await tx.address.delete({
      where: { id: addressId },
    });

    if (address.isDefault) {
      const nextDefault = await tx.address.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });

      if (nextDefault) {
        await tx.address.update({
          where: { id: nextDefault.id },
          data: { isDefault: true },
        });
      }
    }

    return { message: "Address deleted successfully." };
  });
};

export const setBuyerDefaultAddress = async (addressId, userId) => {
  return addressTransaction(async (tx) => {
    const address = await tx.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!address) {
      throw new AppError("Address not found.", 404);
    }

    await tx.address.updateMany({
      where: {
        userId,
        isDefault: true,
      },
      data: { isDefault: false },
    });

    return tx.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  });
};