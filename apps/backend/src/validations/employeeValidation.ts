import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

export const createEmployeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional().default(""),
  departmentName: z.string().min(1, "Department is required"),
});

export function validateCreateEmployee(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const result = createEmployeeSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      errors: result.error.issues.map((i) => i.message),
    });
    return;
  }
  req.body = result.data;
  next();
}

export const validateUpdateEmployee = validateCreateEmployee;
