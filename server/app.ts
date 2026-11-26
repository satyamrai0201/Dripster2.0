import "./env.js";
import express, { type NextFunction, type Request, type Response } from "express";
import { registerRoutes } from "./routes.js";

export const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (req.path.startsWith("/api")) {
      console.log(`${req.method} ${req.path} ${res.statusCode} in ${Date.now() - start}ms`);
    }
  });
  next();
});

registerRoutes(app);
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  console.error("Server error:", err);
  res.status(status).json({ message: status >= 500 ? "Internal Server Error" : err.message });
});

export default app;
