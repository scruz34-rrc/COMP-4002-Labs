import * as RoleRepo from "../apis/roleRepo";
import type { Role } from "../types/role";

export interface CreateRoleResult {
  success: boolean;
  errors: string[];
  role?: Role;
}

export async function createRole(
  title: string,
  firstName: string,
  lastName: string,
  sessionToken: string | null
): Promise<CreateRoleResult> {
  if (!sessionToken) {
    return { success: false, errors: ["You must be signed in to add roles."] };
  }
  try {
    const role = await RoleRepo.createRole(title, firstName, lastName, sessionToken);
    return { success: true, errors: [], role };
  } catch (err) {
    return { success: false, errors: [`${err instanceof Error ? err.message : err}`] };
  }
}

export async function deleteRole(
  id: string,
  sessionToken: string | null
): Promise<{ success: boolean; errors: string[] }> {
  if (!sessionToken) {
    return { success: false, errors: ["You must be signed in to delete roles."] };
  }
  try {
    await RoleRepo.deleteRole(id, sessionToken);
    return { success: true, errors: [] };
  } catch (err) {
    return { success: false, errors: [`${err instanceof Error ? err.message : err}`] };
  }
}
