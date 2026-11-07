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
  lastName: string
): Promise<CreateRoleResult> {
  try {
    const role = await RoleRepo.createRole(title, firstName, lastName);
    return { success: true, errors: [], role };
  } catch (err) {
    return { success: false, errors: [`${err instanceof Error ? err.message : err}`] };
  }
}