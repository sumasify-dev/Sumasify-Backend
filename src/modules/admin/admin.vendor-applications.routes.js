import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import {getApplications,reviewApplication} from "./admin.vendor-applications.controller.js";

const router = Router();

router.get("/vendor-applications",authenticate,authorizeRoles("ADMIN"),getApplications);
router.patch("/vendor-applications/:id",authenticate,authorizeRoles("ADMIN"),reviewApplication);
export default router;