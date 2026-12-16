import { Router } from "express";
import { authenticate } from "../../middleware/utils/authenticate.js";
import { authorizeRoles } from "../../middleware/utils/authorize.js";
import {getUsers,getUser,updateUser} from "./admin.users.controller.js";

const router = Router();

router.get("/users",authenticate,authorizeRoles("ADMIN"),getUsers);
router.get("/users/:userid",authenticate,authorizeRoles("ADMIN"),getUser);
router.patch("/users/:userid",authenticate,authorizeRoles("ADMIN"),updateUser);
export default router;