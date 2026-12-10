import { prisma } from "../db/prisma";
import type { Department } from "../../../../shared/types/department";
import type { Employee } from "../../../../shared/types/employee";

export async function getDepartments(): Promise<Department[]> {
  const rows = await prisma.department.findMany({
    include: { employees: true },
  });

  return rows.map((d) => ({
    id: d.id,
    name: d.name,
    employees: d.employees.map((e) => ({
      id: e.id,
      firstName: e.firstName,
      lastName: e.lastName ?? undefined,
    })),
  }));
}

export async function createEmployee(
  firstName: string,
  lastName: string,
  departmentName: string
): Promise<Employee> {
  const department = await prisma.department.findUnique({
    where: { name: departmentName },
  });
  if (!department) throw new Error("Department not found");

  const row = await prisma.employee.create({
    data: {
      firstName,
      lastName: lastName || null,
      departmentId: department.id,
    },
  });

  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName ?? undefined,
  };
}

export async function updateEmployee(
  id: string,
  firstName: string,
  lastName: string,
  departmentName: string
): Promise<Employee | null> {
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) return null;

  const department = await prisma.department.findUnique({
    where: { name: departmentName },
  });
  if (!department) throw new Error("Department not found");

  const row = await prisma.employee.update({
    where: { id },
    data: {
      firstName,
      lastName: lastName || null,
      departmentId: department.id,
    },
  });

  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName ?? undefined,
  };
}

export async function deleteEmployee(id: string): Promise<boolean> {
  const { count } = await prisma.employee.deleteMany({ where: { id } });
  return count > 0;
}
