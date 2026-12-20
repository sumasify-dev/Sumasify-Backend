import { Router } from "express";

import { authenticate } from "../../middleware/utils/authenticate.js";

import {
  getNotificationsController,
  markNotificationAsReadController,
} from "./notification.controller.js";

const router = Router();

router.get("/", authenticate, getNotificationsController);

router.patch("/:id/read", authenticate, markNotificationAsReadController);

export default router;