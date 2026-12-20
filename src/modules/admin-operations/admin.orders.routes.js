import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import { getOrders } from "./admin.orders.controller.js";

const router = Router();

router.get("/orders",authenticate,authorizeRoles("ADMIN"),getOrders);
export default router;