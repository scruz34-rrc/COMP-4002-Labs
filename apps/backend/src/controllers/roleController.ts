import type { Request, Response, NextFunction } from "express";
import * as RoleService from "../services/roleService";
import * as RoleRepo from "../repositories/roleRepo";

export async function getRoles(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const roles = await RoleRepo.getRoles();
    res.status(200).json(roles);
  } catch (err) {
    next(err);
  }
}

export async function createRole(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { title, firstName, lastName } = req.body;
    const result = await RoleService.createRole(title, firstName, lastName);
    if (!result.success) {
      res.status(400).json({ errors: result.errors });
      return;
    }
    res.status(201).json(result.role);
  } catch (err) {
    next(err);
  }
}