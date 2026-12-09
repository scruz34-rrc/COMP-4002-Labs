import type { Department } from "../types/department";
import type { Employee } from "../types/employee";

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const endpoint = `${baseUrl}/api/v1/employees`;

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function getDepartments(): Promise<Department[]> {
  const response = await fetch(endpoint);
  return readJson<Department[]>(response);
}

export async function createEmployee(
  firstName: string,
  lastName: string,
  departmentName: string,
  sessionToken: string
): Promise<Employee> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ firstName, lastName, departmentName }),
  });

  if (response.status === 401) {
    throw new Error("You must be signed in to do that.");
  }

  if (response.status === 400) {
    const { errors } = (await response.json()) as { errors: string[] };
    throw new Error(errors.join(", "));
  }

  return readJson<Employee>(response);
}