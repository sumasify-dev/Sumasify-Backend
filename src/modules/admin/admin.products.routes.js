import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import {getProducts,getProduct,updateProduct} from "./admin.products.controller.js";

const router = Router();

router.get("/products",authenticate,authorizeRoles("ADMIN"), getProducts);
router.get("/products/:productid",authenticate,authorizeRoles("ADMIN"),getProduct);
router.patch("/products/:productid",authenticate,authorizeRoles("ADMIN"),updateProduct);
export default router;