import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import departments from "./data/departments.json" with { type: "json" };
import roles from "./data/roles.json" with { type: "json" };

const prisma = new PrismaClient();

type DepartmentSeed = {
  name: string;
  employees: { firstName: string; lastName?: string }[];
};
type RoleSeed = { title: string; holder?: string };

async function main() {
  console.log("Starting seed…");

  await prisma.$transaction(async (tx) => {
    await tx.employee.deleteMany();
    await tx.role.deleteMany();
    await tx.department.deleteMany();

    // 1. Departments + their employees
    for (const dept of departments as DepartmentSeed[]) {
      const created = await tx.department.create({ data: { name: dept.name } });
      if (dept.employees.length > 0) {
        await tx.employee.createMany({
          data: dept.employees.map((e) => ({
            firstName: e.firstName,
            lastName: e.lastName ?? null,
            departmentId: created.id,
          })),
        });
      }
    }

    // 2. Roles (create, then link holder by full name)
    for (const r of roles as RoleSeed[]) {
      const role = await tx.role.create({ data: { title: r.title } });
      if (r.holder) {
        const [firstName, ...rest] = r.holder.split(" ");
        const lastName = rest.join(" ");
        const employee = await tx.employee.findFirst({
          where: { firstName, lastName: lastName || null },
        });
        if (!employee) {
          console.warn(`No employee found for role "${r.title}" — holder "${r.holder}"`);
          continue;
        }
        await tx.employee.update({
          where: { id: employee.id },
          data: { roleId: role.id },
        });
      }
    }
  });

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });