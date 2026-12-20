import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import { settleVendorOrderGroupController } from "./admin.vendor-orders.settlement.controller.js";

const router = Router();

router.patch("/:groupid/settlement",authenticate,authorizeRoles("ADMIN", "SUPER_ADMIN"),settleVendorOrderGroupController);
export default router;