import { Router } from "express";
import {uploadProductImageController} from "./upload.controller.js";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import { uploadProductImage } from "../../middleware/utils/upload.js";

const router = Router();
router.post("/uploads/product-images",authenticate,authorizeRoles("VENDOR"),uploadProductImage,uploadProductImageController);

export default router;