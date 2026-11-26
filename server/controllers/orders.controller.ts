import express from "express";
import { insertOrderSchema } from "../../shared/schema.js";
import { storage } from "../storage.js";
import { isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Get orders for the authenticated user
router.get("/", async (req, res, next) => {
  try {
    const userId = (req.user as any).id;
    const orders = await storage.getOrders(userId);
    const addresses = await storage.getUserAddresses(userId);
    res.status(200).json(orders.map(order => ({
      ...order,
      shippingAddress: addresses.find(address => address.id === order.shippingAddressId) || null,
    })));
  } catch (error) {
    next(error);
  }
});

// Get all orders (admin only)
router.get("/admin", isAdmin, async (req, res, next) => {
  try {
    const orders = await storage.getAllOrders();
    
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
});

// Get a specific order
router.get("/:id", async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id);
    const order = await storage.getOrder(orderId);
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    // Check if user is authorized to view this order
    if ((req.user as any).role !== "admin" && (req.user as any).id !== order.userId) {
      return res.status(403).json({ message: "Unauthorized to view this order" });
    }
    
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
});

// Create a new order
router.post("/", async (req, res, next) => {
  try {
    const userId = (req.user as any).id;
    const address = req.body.address;
    const paymentMethod = req.body.paymentMethod;
    if (!req.body.items || !Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }
    if (paymentMethod !== "Cash on Delivery") {
      return res.status(400).json({ message: "Online payments are not configured. Choose Cash on Delivery." });
    }

    const addressFields = ["fullName", "addressLine1", "city", "state", "postalCode", "country", "phone"];
    if (!address || addressFields.some(field => typeof address[field] !== "string" || !address[field].trim())) {
      return res.status(400).json({ message: "A complete delivery address is required." });
    }

    const orderItems = [];
    for (const item of req.body.items) {
      const productId = Number(item?.product?.id);
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Order contains an invalid product or quantity." });
      }
      const product = await storage.getProduct(productId);
      if (!product) return res.status(400).json({ message: "An item in this order is no longer available." });
      if (product.stock < quantity) {
        return res.status(400).json({ message: `${product.name} does not have enough stock.` });
      }
      orderItems.push({ product, quantity, size: item.size, color: item.color });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const discount = Math.round(subtotal * 0.1);
    const shipping = subtotal > 5000 ? 0 : 99;
    const tax = Math.round((subtotal - discount) * 0.05);
    const total = subtotal - discount + shipping + tax;
    const savedAddress = await storage.createAddress({
      userId,
      fullName: address.fullName.trim(),
      addressLine1: address.addressLine1.trim(),
      addressLine2: typeof address.addressLine2 === "string" ? address.addressLine2.trim() || null : null,
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country.trim(),
      phone: address.phone.trim(),
      isDefault: false,
    });

    const orderData = {
      userId,
      items: JSON.stringify(orderItems),
      total,
      status: "pending",
      shippingAddressId: savedAddress.id,
      paymentMethod,
    };

    const newOrder = await storage.createOrder(orderData);
    res.status(201).json({ ...newOrder, shippingAddress: savedAddress });
  } catch (error) {
    next(error);
  }
});

// Update order status (admin only)
router.patch("/:id", isAdmin, async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id);
    const { status } = req.body;
    
    // Validate status
    if (!status || !["pending", "processing", "shipped", "delivered", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }
    
    // Update order
    const updatedOrder = await storage.updateOrderStatus(orderId, status);
    
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
});

export const orderRoutes = router;
