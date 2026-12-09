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
  departmentName: string,
  sessionToken: string | null
): Promise<CreateEmployeeResult> {
  if (!sessionToken) {
    return { success: false, errors: ["You must be signed in to add employees."] };
  }
  try {
    const employee = await EmployeeRepo.createEmployee(
      firstName,
      lastName,
      departmentName,
      sessionToken
    );
    return { success: true, errors: [], employee };
  } catch (err) {
    return { success: false, errors: [`${err instanceof Error ? err.message : err}`] };
  }
}