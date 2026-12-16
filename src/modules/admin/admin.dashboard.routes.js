import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import { getDashboard } from "./admin.dashboard.controller.js";

const router = Router();

router.get("/dashboard",authenticate,authorizeRoles("ADMIN"),getDashboard);
export default router;