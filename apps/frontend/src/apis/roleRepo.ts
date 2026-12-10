import type { Role } from "../types/role";

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const endpoint = `${baseUrl}/api/v1/roles`;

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

// admin only
export async function deleteRole(
  id: string,
  sessionToken: string
): Promise<void> {
  const response = await fetch(`${endpoint}/${id}`, {
    method: "DELETE",
    headers: authHeaders(sessionToken),
  });
  await throwIfError(response);
}
