import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {createAddressSchema,updateAddressSchema,addressIdSchema} from "./address.validation.js";
import {
  getBuyerAddresses,
  getBuyerAddress,
  addBuyerAddress,
  editBuyerAddress,
  removeBuyerAddress,
  setBuyerDefaultAddress,
} from "./address.service.js";

export const createBuyerAddress = asyncHandler(async (req, res) => {
  const validatedData = createAddressSchema.parse(req.body);

  const address = await addBuyerAddress(req.user.id, validatedData);

  res.status(201).json({
    data: address,
  });
});

export const getBuyerAddressesController = asyncHandler(async (req, res) => {
  const addresses = await getBuyerAddresses(req.user.id);

  res.status(200).json({
    data: addresses,
  });
});

export const getBuyerAddressController = asyncHandler(async (req, res) => {
  const { addressid } = addressIdSchema.parse(req.params);

  const address = await getBuyerAddress(addressid, req.user.id);

  res.status(200).json({
    data: address,
  });
});

export const updateBuyerAddress = asyncHandler(async (req, res) => {
  const { addressid } = addressIdSchema.parse(req.params);
  const validatedData = updateAddressSchema.parse(req.body);

  const address = await editBuyerAddress(
    addressid,
    req.user.id,
    validatedData,
  );

  res.status(200).json({
    data: address,
  });
});

export const deleteBuyerAddress = asyncHandler(async (req, res) => {
  const { addressid } = addressIdSchema.parse(req.params);

  const result = await removeBuyerAddress(addressid, req.user.id);

  res.status(200).json({
    data: result,
  });
});

export const setDefaultBuyerAddress = asyncHandler(async (req, res) => {
  const { addressid } = addressIdSchema.parse(req.params);

  const address = await setBuyerDefaultAddress(addressid, req.user.id);

  res.status(200).json({
    data: address,
  });
});