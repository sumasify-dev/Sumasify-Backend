import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import categoryRoutes from "../modules/categories/category.routes.js";
import productRoutes from "../modules/catalog/product.routes.js";
import cartRoutes from "../modules/carts/cart.routes.js";
import checkoutRoutes from "../modules/checkout/checkout.routes.js";
import orderRoutes from "../modules/orders/order.routes.js";
import paymentRoutes from "../modules/payments/payment.routes.js";
import vendorApplicationRoutes from "../modules/vendor-applications/vendor-application.routes.js";
import vendorProfileRoutes from "../modules/vendors/vendor-profile.routes.js";
import vendorProductRoutes from "../modules/vendors/vendor-product.routes.js";
import vendorInventoryRoutes from "../modules/vendors/vendor-inventory.routes.js";
import uploadRoutes from "../modules/uploads/upload.routes.js";
import vendorOrderRoutes from "../modules/vendor-orders/vendor-order.routes.js";
import adminDashboardRoutes from "../modules/admin/admin.dashboard.routes.js";
import adminVendorApplicationRoutes from "../modules/admin/admin.vendor-applications.routes.js"
import adminProductRoutes from "../modules/admin/admin.products.routes.js";
import adminUserRoutes from "../modules/admin-operations/admin.users.routes.js";
import adminOrderRoutes from "../modules/admin-operations/admin.orders.routes.js";
import adminPaymentRoutes from "../modules/admin-operations/admin.payments.routes.js";
import adminVendorOrderSettlmentRoutes from "../modules/admin-operations/admin.vendor-orders.settlement.routes.js";
import notificationRoutes from "../modules/notifications/notification.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use(categoryRoutes);
router.use(productRoutes);
router.use(cartRoutes);
router.use("/checkout", checkoutRoutes);
router.use(orderRoutes);
router.use(paymentRoutes);
router.use(vendorApplicationRoutes);
router.use(vendorProfileRoutes);
router.use(vendorProductRoutes);
router.use(vendorInventoryRoutes);
router.use(uploadRoutes);
router.use(vendorOrderRoutes);
router.use(adminDashboardRoutes);
router.use(adminVendorApplicationRoutes);
router.use(adminProductRoutes);
router.use(adminUserRoutes);
router.use(adminOrderRoutes);
router.use(adminPaymentRoutes);
router.use(adminVendorOrderSettlmentRoutes);
router.use(notificationRoutes);

export default router;
