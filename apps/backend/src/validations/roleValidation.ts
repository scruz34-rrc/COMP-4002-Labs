import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

export const createRoleSchema = z.object({
  title: z.string().min(1, "Role title is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional().default(""),
});

export function validateCreateRole(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const result = createRoleSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      errors: result.error.issues.map((i) => i.message),
    });
    return;
  }
  req.body = result.data;
  next();
}