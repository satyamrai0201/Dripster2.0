import type { NextFunction, Request, Response } from "express";
import type { User } from "@shared/schema";
import { verifyFirebaseIdToken } from "../auth/firebaseIdToken.js";
import { storage } from "../storage.js";

type AuthenticatedRequest = Request & { user?: User };
class InvalidTokenError extends Error {}

async function attachFirebaseUser(req: Request): Promise<User | undefined> {
  const authorization = req.header("authorization");
  if (!authorization) return undefined;

  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new InvalidTokenError("Invalid authorization header.");

  let identity;
  try { identity = await verifyFirebaseIdToken(match[1]); }
  catch { throw new InvalidTokenError("Invalid or expired sign-in token."); }
  const user = await storage.getOrCreateFirebaseUser(identity);
  (req as AuthenticatedRequest).user = user;
  return user;
}

export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  attachFirebaseUser(req)
    .then(user => user
      ? next()
      : res.status(401).json({ message: "Unauthorized - Please sign in to continue." }))
    .catch(error => error instanceof InvalidTokenError
      ? res.status(401).json({ message: error.message })
      : next(error));
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if ((req as AuthenticatedRequest).user?.role === "admin") return next();
  return res.status(403).json({ message: "Forbidden - Admin access required." });
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.header("authorization")) return next();

  attachFirebaseUser(req)
    .then(() => next())
    .catch(error => error instanceof InvalidTokenError
      ? res.status(401).json({ message: error.message })
      : next(error));
};
