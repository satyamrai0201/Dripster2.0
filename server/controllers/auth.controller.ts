import express from "express";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/status", optionalAuth, (req, res) => {
  const user = req.user;
  if (!user) {
    return res.status(200).json({ isAuthenticated: false, user: null });
  }

  const { password: _password, ...safeUser } = user;
  return res.status(200).json({ isAuthenticated: true, user: safeUser });
});

export const authRoutes = router;
