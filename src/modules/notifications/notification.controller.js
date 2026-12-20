import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import { AppError } from "../../middleware/utils/AppError.js";

import {
  getUserNotifications,
  readUserNotification,
} from "./notification.service.js";

import { notificationIdSchema } from "./notification.validation.js";

export const getNotificationsController = asyncHandler(
  async (req, res) => {
    const result = await getUserNotifications(req.user.id);

    res.status(200).json({
      data: result,
    });
  }
);

export const markNotificationAsReadController = asyncHandler(
  async (req, res) => {
    const validation = notificationIdSchema.safeParse(req.params);

    if (!validation.success) {
      throw new AppError(
        "Invalid notification ID.",
        400,
        "VALIDATION_ERROR",
        validation.error.flatten()
      );
    }

    const result = await readUserNotification({
      notificationId: validation.data.id,
      userId: req.user.id,
    });

    res.status(200).json({
      data: result,
    });
  }
);