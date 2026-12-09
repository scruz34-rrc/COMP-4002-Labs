import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

// Rejects requests without a signed-in user (401 instead of Clerk's redirect)
export function requireSignedIn(req: Request, res: Response, next: NextFunction) {
  const { userId } = getAuth(req);

  if (!userId) {
    res.status(401).json({ errors: ["You must be signed in to do that."] });
    return;
  }

  next();
}