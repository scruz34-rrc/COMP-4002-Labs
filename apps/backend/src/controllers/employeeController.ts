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