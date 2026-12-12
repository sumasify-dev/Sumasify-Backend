import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import {listVendorOrders,getVendorOrder,changeVendorOrderStatus} from "./vendor-order.controller.js";

const router = Router();

router.get("/vendor/orders",authenticate,authorizeRoles("VENDOR"),listVendorOrders);
router.get("/vendor/orders/:groupid",authenticate,authorizeRoles("VENDOR"),getVendorOrder);
router.patch("/vendor/orders/:groupid/status",authenticate,authorizeRoles("VENDOR"),changeVendorOrderStatus);

export default router;