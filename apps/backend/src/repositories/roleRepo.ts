import { prisma } from "../db/prisma";
import type { Role } from "../../../../shared/types/role";

export async function getRoles(): Promise<Role[]> {
  const rows = await prisma.role.findMany({ include: { employee: true } });

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    employee: r.employee
      ? {
          id: r.employee.id,
          firstName: r.employee.firstName,
          lastName: r.employee.lastName ?? undefined,
        }
      : undefined,
  }));
}

export async function createRole(
  title: string,
  firstName: string,
  lastName: string
): Promise<Role> {
  const existing = await prisma.role.findUnique({
    where: { title },
    include: { employee: true },
  });

  if (existing?.employee) throw new Error("Role is already occupied");

  const role = existing ?? (await prisma.role.create({ data: { title } }));

  const dept = await prisma.department.findUnique({
    where: { name: "Administration" },
  });
  if (!dept) throw new Error("Default department 'Administration' not found");

  const emp = await prisma.employee.create({
    data: {
      firstName,
      lastName: lastName || null,
      departmentId: dept.id,
      roleId: role.id,
    },
  });

  return {
    id: role.id,
    title: role.title,
    employee: {
      id: emp.id,
      firstName: emp.firstName,
      lastName: emp.lastName ?? undefined,
    },
  };
}

export async function deleteRole(id: string): Promise<boolean> {
  const { count } = await prisma.role.deleteMany({ where: { id } });
  return count > 0;
}
