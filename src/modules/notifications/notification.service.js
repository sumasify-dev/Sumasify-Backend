import { AppError } from "../../middleware/utils/AppError.js";
import {findUserNotifications, markNotificationAsRead,findUserNotificationById} from "./notification.model.js";

export async function getUserNotifications(userId) {return findUserNotifications(userId)};

export async function readUserNotification({ notificationId, userId }) {
  const updateResult = await markNotificationAsRead(notificationId,userId);

  const notification = await findUserNotificationById(
    notificationId,
    userId
  );

  if (!notification) {
    throw new AppError(
      "Notification not found.",
      404,
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return notification;
}
