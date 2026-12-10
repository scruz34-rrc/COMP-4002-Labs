import { useState } from "react";
import { Show, useAuth } from "@clerk/react";
import * as EmployeeService from "../../../services/employeeService";
import type { Employee } from "../../../types/employee";
import type { Department } from "../../../types/department";
import { ADMIN_ROLE } from "../../../auth/roles";
import styles from "../Features.module.css";

interface EmployeeListItemProps {
  employee: Employee;
  departmentName: string;
  departments: Department[];
  onChanged: () => Promise<void>;
}

export function EmployeeListItem({
  employee,
  departmentName,
  departments,
  onChanged,
}: EmployeeListItemProps) {
  const { getToken } = useAuth();
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(employee.firstName);
  const [lastName, setLastName] = useState(employee.lastName ?? "");
  const [department, setDepartment] = useState(departmentName);
  const [errors, setErrors] = useState<string[]>([]);

  const startEditing = () => {
    setFirstName(employee.firstName);
    setLastName(employee.lastName ?? "");
    setDepartment(departmentName);
    setErrors([]);
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await EmployeeService.updateEmployee(
      employee.id,
      firstName,
      lastName,
      department,
      await getToken()
    );
    if (result.success) {
      setEditing(false);
      await onChanged();
    } else {
      setErrors(result.errors);
    }
  };

  const handleDelete = async () => {
    const name = `${employee.firstName} ${employee.lastName ?? ""}`.trim();
    if (!window.confirm(`Delete ${name}? This can't be undone.`)) return;

    const result = await EmployeeService.deleteEmployee(employee.id, await getToken());
    if (result.success) {
      await onChanged();
    } else {
      setErrors(result.errors);
    }
  };

  if (editing) {
    return (
      <li>
        <form className={styles.inlineForm} onSubmit={handleSave}>
          <input
            type="text"
            aria-label="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            type="text"
            aria-label="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <select
            aria-label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            {departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <button type="submit">Save</button>
          <button type="button" onClick={() => setEditing(false)}>Cancel</button>
        </form>
        {errors.map((m) => (
          <p className={styles.error} key={m}>{m}</p>
        ))}
      </li>
    );
  }

  return (
    <li>
      {employee.firstName} {employee.lastName}
      {/* only rendered for members with the admin role in the active organization */}
      <Show when={{ role: ADMIN_ROLE }}>
        <span className={styles.adminActions}>
          <button type="button" onClick={startEditing}>Edit</button>
          <button type="button" className={styles.danger} onClick={handleDelete}>
            Delete
          </button>
        </span>
      </Show>
      {errors.map((m) => (
        <p className={styles.error} key={m}>{m}</p>
      ))}
    </li>
  );
}
