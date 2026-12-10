import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

export const ADMIN_ROLE = "org:admin";

export const requireRole = (role: string) =>
  (req: Request, res: Response, next: NextFunction) => {
    const { userId, has } = getAuth(req);

    if (!userId) {
      res.status(401).json({ errors: ["You must be signed in to do that."] });
      return;
    }

    if (!has({ role })) {
      res.status(403).json({ errors: ["Only administrators can do that."] });
      return;
    }

    next();
  };
