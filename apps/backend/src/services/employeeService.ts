import * as EmployeeRepo from "../repositories/employeeRepo";
import type { Employee } from "../../../../shared/types/employee";

export interface CreateEmployeeResult {
  success: boolean;
  errors: string[];
  employee?: Employee;
}

export async function createEmployee(
  firstName: string,
  lastName: string,
  departmentName: string
): Promise<CreateEmployeeResult> {
  const errors: string[] = [];

  if (firstName.trim().length < 3) {
    errors.push("First names must have at least three characters.");
  }

  const departments = await EmployeeRepo.getDepartments();
  if (!departments.some((d) => d.name === departmentName)) {
    errors.push("Employee must be in an existing department.");
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  try {
    const employee = await EmployeeRepo.createEmployee(
      firstName,
      lastName,
      departmentName
    );
    return { success: true, errors: [], employee };
  } catch (err) {
    return {
      success: false,
      errors: [err instanceof Error ? err.message : String(err)],
    };
  }
}