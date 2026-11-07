import * as EmployeeRepo from "../apis/employeeRepo";
import type { Employee } from "../types/employee";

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
  try {
    const employee = await EmployeeRepo.createEmployee(
      firstName,
      lastName,
      departmentName
    );
    return { success: true, errors: [], employee };
  } catch (err) {
    return { success: false, errors: [`${err instanceof Error ? err.message : err}`] };
  }
}