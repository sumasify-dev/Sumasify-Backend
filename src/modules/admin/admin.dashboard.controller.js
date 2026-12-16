
import { asyncHandler } from "../../middleware/utils/asyncHandler.js";

import { getAdminDashboard } from "./admin.dashboard.service.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getAdminDashboard();

  return res.status(200).json({
    data,
  });
});
