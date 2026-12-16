import {  findAdminOrders,countAdminOrders} from "./admin.orders.model.js";

export async function getAdminOrders({
  status,
  paymentstatus,
  page,
  pagesize,
}) {
  const skip = (page - 1) * pagesize;
  const filters = {status,paymentstatus};

  const [orders, total] = await Promise.all([
    findAdminOrders({
      ...filters,
      skip,
      take: pagesize,
    }),

    countAdminOrders(filters),
  ]);

  return {
    orders,
    pagination: {
      page,
      pagesize,
      total,
      totalPages: Math.ceil(total / pagesize),
    },
  };
}