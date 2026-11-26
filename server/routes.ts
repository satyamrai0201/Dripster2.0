import type { Express } from "express";
import express from "express";
import { authRoutes } from "./controllers/auth.controller";
import { productRoutes } from "./controllers/products.controller";
import { orderRoutes } from "./controllers/orders.controller";
import { wishlistRoutes } from "./controllers/wishlist.controller";
import { wardrobeRoutes } from "./controllers/wardrobe.controller";
import { addressRoutes } from "./controllers/addresses.controller";
import { isAuthenticated, isAdmin } from "./middleware/auth";

export function registerRoutes(app: Express): void {
  // API Routes
  const apiRouter = express.Router();
  
  // Auth routes
  apiRouter.use("/auth", authRoutes);
  
  // Product routes
  apiRouter.use("/products", productRoutes);
  
  // Order routes - require authentication
  apiRouter.use("/orders", isAuthenticated, orderRoutes);
  
  // Wishlist routes - require authentication
  apiRouter.use("/wishlist", isAuthenticated, wishlistRoutes);
  
  // Wardrobe routes - require authentication
  apiRouter.use("/wardrobe", isAuthenticated, wardrobeRoutes);
  apiRouter.use("/addresses", isAuthenticated, addressRoutes);

  // Prefix all routes with /api
  app.use("/api", apiRouter);

  // Health check route
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date() });
  });

}
