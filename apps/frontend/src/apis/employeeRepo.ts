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

async function throwIfError(response: Response): Promise<void> {
  if (response.ok) return;

  if (response.status === 401) {
    throw new Error("You must be signed in to do that.");
  }
  if (response.status === 403) {
    throw new Error("Only administrators can do that.");
  }

  const body = (await response.json().catch(() => null)) as
    | { errors?: string[] }
    | null;
  throw new Error(body?.errors?.join(", ") ?? `API error: ${response.status}`);
}

function authHeaders(sessionToken: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionToken}`,
  };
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
      // lets the back-end verify the request comes from a signed-in user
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

// admin only
export async function updateEmployee(
  id: string,
  firstName: string,
  lastName: string,
  departmentName: string,
  sessionToken: string
): Promise<Employee> {
  const response = await fetch(`${endpoint}/${id}`, {
    method: "PUT",
    headers: authHeaders(sessionToken),
    body: JSON.stringify({ firstName, lastName, departmentName }),
  });
  await throwIfError(response);
  return (await response.json()) as Employee;
}

// admin only
export async function deleteEmployee(
  id: string,
  sessionToken: string
): Promise<void> {
  const response = await fetch(`${endpoint}/${id}`, {
    method: "DELETE",
    headers: authHeaders(sessionToken),
  });
  await throwIfError(response);
}
