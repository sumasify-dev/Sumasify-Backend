import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import { updateAdminPayment } from "./admin.payments.controller.js";

const router = Router();

router.patch("/:paymentid", authenticate, authorizeRoles("ADMIN"), updateAdminPayment);
export default router;