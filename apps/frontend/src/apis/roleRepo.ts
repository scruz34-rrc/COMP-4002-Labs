import type { Role } from "../types/role";

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const endpoint = `${baseUrl}/api/v1/roles`;

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function getRoles(): Promise<Role[]> {
  const response = await fetch(endpoint);
  return readJson<Role[]>(response);
}

export async function createRole(
  title: string,
  firstName: string,
  lastName: string,
  sessionToken: string
): Promise<Role> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ title, firstName, lastName }),
  });

  if (response.status === 401) {
    throw new Error("You must be signed in to do that.");
  }

  if (response.status === 400) {
    const { errors } = (await response.json()) as { errors: string[] };
    throw new Error(errors.join(", "));
  }

  return readJson<Role>(response);
}