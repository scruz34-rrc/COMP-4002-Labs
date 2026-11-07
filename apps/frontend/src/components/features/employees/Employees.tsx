import { useCallback, useEffect, useState } from "react";
import { useFormInput } from "../../../hooks/useFormInput";
import * as EmployeeService from "../../../services/employeeService";
import * as EmployeeRepo from "../../../apis/employeeRepo";
import type { Department } from "../../../types/department";
import styles from "../Features.module.css";

export function Employees() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();

  const firstNameInput = useFormInput("");
  const lastNameInput = useFormInput("");
  const departmentInput = useFormInput("");

  const refreshDepartments = useCallback(async () => {
    try {
      const data = await EmployeeRepo.getDepartments();
      setDepartments(data);
      setLoadError(undefined);
    } catch (err) {
      setLoadError(`${err instanceof Error ? err.message : err}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDepartments();
  }, [refreshDepartments]);

  const handleEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors([]);

    const result = await EmployeeService.createEmployee(
      firstNameInput.value,
      lastNameInput.value,
      departmentInput.value
    );

    if (result.success) {
      await refreshDepartments();
      firstNameInput.setValue("");
      lastNameInput.setValue("");
      departmentInput.setValue("");
      firstNameInput.setMessages([]);
      departmentInput.setMessages([]);
    } else {
      setFormErrors(result.errors);
    }
  };

  if (loading) return <p>Loading departments…</p>;
  if (loadError) return <p className={styles.error}>{loadError}</p>;

  return (
    <>
      <section>
        <h1>Employees by Department</h1>
        {departments.map((d) => (
          <section key={d.id}>
            <h2>{d.name}</h2>
            <ul className={styles.employees}>
              {d.employees.map((e) => (
                <li key={e.id}>
                  {e.firstName} {e.lastName}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section className={styles.input}>
        <h2>Add New Employee</h2>
        <form onSubmit={handleEmployeeSubmit}>
          <div>
            <label>
              First Name:{" "}
              <input
                type="text"
                value={firstNameInput.value}
                onChange={(e) => firstNameInput.setValue(e.target.value)}
              />
            </label>
            {firstNameInput.messages.map((msg) => (
              <p className={styles.error} key={msg}>{msg}</p>
            ))}
          </div>

          <div>
            <label>
              Last Name:{" "}
              <input
                type="text"
                value={lastNameInput.value}
                onChange={(e) => lastNameInput.setValue(e.target.value)}
              />
            </label>
          </div>

          <div>
            <label>
              Department:{" "}
              <select
                value={departmentInput.value}
                onChange={(e) => departmentInput.setValue(e.target.value)}
              >
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </label>
            {departmentInput.messages.map((msg) => (
              <p className={styles.error} key={msg}>{msg}</p>
            ))}
          </div>

          <div>
            {formErrors.map((msg) => (
              <p className={styles.error} key={msg}>{msg}</p>
            ))}
          </div>

          <div>
            <input type="submit" value="Add Employee" />
          </div>
        </form>
      </section>
    </>
  );
}