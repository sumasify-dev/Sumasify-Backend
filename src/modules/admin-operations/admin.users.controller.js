import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {listAdminUsersSchema,adminUserIdSchema,updateAdminUserSchema} from "./admin.users.validation.js";
import {getAdminUsers,getAdminUserById,updateAdminUserAccountStatus} from "./admin.users.service.js";

export const getUsers = asyncHandler(async (req, res) => {
  const query = listAdminUsersSchema.parse(req.query);

  const result = await getAdminUsers(query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const { userid } = adminUserIdSchema.parse(req.params);

  const user = await getAdminUserById(userid);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { userid } = adminUserIdSchema.parse(req.params);

  const { accountstatus } = updateAdminUserSchema.parse(req.body);

  const user = await updateAdminUserAccountStatus({
    userid,
    adminUserId: req.user.id,
    accountstatus,
  });

  res.status(200).json({
    success: true,
    message: "User account status updated successfully.",
    data: user,
  });
});