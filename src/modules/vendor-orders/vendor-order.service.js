import {findVendorOrders,countVendorOrders,findVendorOrderById,updateVendorOrderGroup,findVendorByUserId} from "./vendor-order.model.js";
import { AppError } from "../../middleware/utils/AppError.js";

const ALLOWED_TRANSITIONS = {
  NEW: ["CONFIRMED"],
  CONFIRMED: ["READY"],
  READY: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: ["COMPLETED"],
};

function formatMoney(amount) {
  return amount.toFixed(2);
}

function formatVendorOrder(group) {
  return {
    id: group.id,
    groupnumber: group.groupNumber,

    order: {
      id: group.order.id,
      ordernumber: group.order.orderNumber,
      status: group.order.status.toLowerCase(),
      paymentstatus: group.order.paymentStatus.toLowerCase(),
      deliveryaddresssnapshot: group.order.deliveryAddressSnapshot,
      placedat: group.order.placedAt,
    },

    subtotalamount: formatMoney(group.subtotalAmount),
    deliveryamount: formatMoney(group.deliveryAmount),
    commissionamount: formatMoney(group.commissionAmount),
    payoutamount: formatMoney(group.payoutAmount),

    fulfilmentstatus: group.fulfilmentStatus.toLowerCase(),
    deliverymethod: group.deliveryMethod.toLowerCase(),
    vendornotes: group.vendorNotes,

    items: group.orderItems.map((item) => ({
      id: item.id,
      productid: item.productId,
      productname: item.productNameSnapshot,
      unitpriceamount: formatMoney(item.unitPriceAmount),
      quantity: item.quantity,
      linetotalamount: formatMoney(item.lineTotalAmount),
      imageurl: item.imageUrlSnapshot,
    })),

    createdat: group.createdAt,
    updatedat: group.updatedAt,
  };
}

export function createVendorOrderService({
  findVendorByUserId,
  findVendorOrders,
  countVendorOrders,
  findVendorOrderById,
  updateVendorOrderGroup,
}) {
  async function getApprovedVendor(userId) {
    const vendor = await findVendorByUserId({ userId });

    if (
      !vendor ||
      vendor.status !== "ACTIVE" ||
      !vendor.approvedAt
    ) {
      throw new AppError(
        "Your vendor account is not approved or active",
        403,
        "VENDOR_NOT_APPROVED"
      );
    }

    return vendor;
  }

  async function getVendorOrders({
    userId,
    status,
    page,
    pageSize,
  }) {
    const vendor = await getApprovedVendor(userId);

    const skip = (page - 1) * pageSize;
    const prismaStatus = status?.toUpperCase();

    const [groups, total] = await Promise.all([
      findVendorOrders({
        vendorId: vendor.id,
        status: prismaStatus,
        skip,
        take: pageSize,
      }),

      countVendorOrders({
        vendorId: vendor.id,
        status: prismaStatus,
      }),
    ]);

    return {
      data: groups.map(formatVendorOrder),
      meta: {
        page,
        pagesize: pageSize,
        total,
        totalpages: Math.ceil(total / pageSize),
      },
    };
  }

  async function getVendorOrderById({
    userId,
    groupId,
  }) {
    const vendor = await getApprovedVendor(userId);

    const group = await findVendorOrderById({
      groupId,
      vendorId: vendor.id,
    });

    if (!group) {
      throw new AppError(
        "Vendor order not found",
        404,
        "VENDOR_ORDER_NOT_FOUND"
      );
    }

    return formatVendorOrder(group);
  }

  async function updateVendorOrderStatus({
    userId,
    groupId,
    status,
    vendorNotes,
  }) {
    const vendor = await getApprovedVendor(userId);

    const group = await findVendorOrderById({
      groupId,
      vendorId: vendor.id,
    });

    if (!group) {
      throw new AppError(
        "Vendor order not found",
        404,
        "VENDOR_ORDER_NOT_FOUND"
      );
    }

    // Payment must be verified before fulfilment.
    if (group.order.paymentStatus !== "VERIFIED") {
      throw new AppError(
        "Fulfilment cannot begin before payment verification",
        409,
        "PAYMENT_NOT_VERIFIED"
      );
    }

    const currentStatus = group.fulfilmentStatus;
    const nextStatus = status.toUpperCase();

    const allowedStatuses = ALLOWED_TRANSITIONS[currentStatus];

    if (!allowedStatuses?.includes(nextStatus)) {
      throw new AppError(
        `Cannot transition vendor order from ${currentStatus} to ${nextStatus}`,
        409,
        "INVALID_FULFILMENT_TRANSITION"
      );
    }

    // Atomic update: only update if the status has not changed.
    const updatedGroup = await updateVendorOrderGroup({
      groupId,
      vendorId: vendor.id,
      currentStatus,
      data: {
        fulfilmentStatus: nextStatus,
        ...(vendorNotes !== undefined && {
          vendorNotes,
        }),
      },
    });

    if (!updatedGroup) {
      throw new AppError(
        "Vendor order status has changed. Please refresh and try again.",
        409,
        "VENDOR_ORDER_CONFLICT"
      );
    }

    return formatVendorOrder(updatedGroup);
  }

  return {
    getVendorOrders,
    getVendorOrderById,
    updateVendorOrderStatus,
  };
}

// Production instance
const vendorOrderService = createVendorOrderService({
  findVendorByUserId,
  findVendorOrders,
  countVendorOrders,
  findVendorOrderById,
  updateVendorOrderGroup,
});

export const {
  getVendorOrders,
  getVendorOrderById,
  updateVendorOrderStatus,
} = vendorOrderService;