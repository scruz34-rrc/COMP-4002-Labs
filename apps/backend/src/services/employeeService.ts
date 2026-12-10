import * as EmployeeRepo from "../repositories/employeeRepo";
import type { Employee } from "../../../../shared/types/employee";

export interface CreateEmployeeResult {
  success: boolean;
  errors: string[];
  employee?: Employee;
}

export interface UpdateEmployeeResult {
  success: boolean;
  notFound?: boolean;
  errors: string[];
  employee?: Employee;
}

// business rules shared by create and update
async function validateEmployee(
  firstName: string,
  departmentName: string
): Promise<string[]> {
  const errors: string[] = [];

  if (firstName.trim().length < 3) {
    errors.push("First names must have at least three characters.");
  }

  const departments = await EmployeeRepo.getDepartments();
  if (!departments.some((d) => d.name === departmentName)) {
    errors.push("Employee must be in an existing department.");
  }

  return errors;
}

export async function createEmployee(
  firstName: string,
  lastName: string,
  departmentName: string
): Promise<CreateEmployeeResult> {
  const errors = await validateEmployee(firstName, departmentName);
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

export async function updateEmployee(
  id: string,
  firstName: string,
  lastName: string,
  departmentName: string
): Promise<UpdateEmployeeResult> {
  const errors = await validateEmployee(firstName, departmentName);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  const employee = await EmployeeRepo.updateEmployee(
    id,
    firstName,
    lastName,
    departmentName
  );
  if (!employee) {
    return { success: false, notFound: true, errors: ["Employee not found."] };
  }
  return { success: true, errors: [], employee };
}
