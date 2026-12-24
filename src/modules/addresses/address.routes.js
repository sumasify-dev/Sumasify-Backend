import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import {
  createBuyerAddress,
  getBuyerAddressesController,
  getBuyerAddressController,
  updateBuyerAddress,
  deleteBuyerAddress,
  setDefaultBuyerAddress,
} from "./address.controller.js";

const router = Router();

router.post("/addresses",authenticate,authorizeRoles("BUYER"),createBuyerAddress);
router.get("/addresses",authenticate,authorizeRoles("BUYER"),getBuyerAddressesController);
router.get("/addresses/:addressid",authenticate,authorizeRoles("BUYER"),getBuyerAddressController);
router.patch("/addresses/:addressid",authenticate,authorizeRoles("BUYER"),updateBuyerAddress);
router.delete("/addresses/:addressid",authenticate,authorizeRoles("BUYER"),deleteBuyerAddress);
router.patch("/addresses/:addressid/default",authenticate,authorizeRoles("BUYER"),setDefaultBuyerAddress);
export default router;