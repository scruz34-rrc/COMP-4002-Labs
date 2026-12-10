import type { Request, Response, NextFunction } from "express";
import * as EmployeeService from "../services/employeeService";
import * as EmployeeRepo from "../repositories/employeeRepo";

export async function getDepartments(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const departments = await EmployeeRepo.getDepartments();
    res.status(200).json(departments);
  } catch (err) {
    next(err);
  }
}

export async function createEmployee(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { firstName, lastName, departmentName } = req.body;
    const result = await EmployeeService.createEmployee(
      firstName,
      lastName,
      departmentName
    );
    if (!result.success) {
      res.status(400).json({ errors: result.errors });
      return;
    }
    res.status(201).json(result.employee);
  } catch (err) {
    next(err);
  }
}

export async function updateEmployee(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const { firstName, lastName, departmentName } = req.body;
    const result = await EmployeeService.updateEmployee(
      req.params.id,
      firstName,
      lastName,
      departmentName
    );
    if (result.notFound) {
      res.status(404).json({ errors: result.errors });
      return;
    }
    if (!result.success) {
      res.status(400).json({ errors: result.errors });
      return;
    }
    res.status(200).json(result.employee);
  } catch (err) {
    next(err);
  }
}

export async function deleteEmployee(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const deleted = await EmployeeRepo.deleteEmployee(req.params.id);
    if (!deleted) {
      res.status(404).json({ errors: ["Employee not found."] });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
