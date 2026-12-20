import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {getVendorApplications, reviewVendorApplication} from "./admin.vendor-applications.service.js";
import {listVendorApplicationsSchema,vendorApplicationIdSchema,reviewVendorApplicationSchema} from "./admin.vendor-applications.validation.js";

export const getApplications = asyncHandler(async (req, res) => {
  const query = listVendorApplicationsSchema.parse(req.query);
  const data = await getVendorApplications(query);
  return res.status(200).json({ data });
});

export const reviewApplication = asyncHandler(async (req, res) => {
  const { id } = vendorApplicationIdSchema.parse(req.params);
  const { decision, rejectionreason } = reviewVendorApplicationSchema.parse(req.body);
  const data = await reviewVendorApplication({
    id,
    adminUserId: req.user.id,
    decision,
    rejectionreason,
  });

  return res.status(200).json({ data });
});