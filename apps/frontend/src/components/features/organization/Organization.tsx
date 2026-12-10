import { useState } from "react";
import { Show, useAuth } from "@clerk/react";
import * as RoleService from "../../../services/roleService";
import type { Role } from "../../../types/role";
import { ADMIN_ROLE } from "../../../auth/roles";
import { useRoles } from "../../../hooks/useRoles";
import { AddRoleForm } from "./AddRoleForm";
import { SignInPrompt } from "../../common/sign-in-prompt/SignInPrompt";
import styles from "../Features.module.css";

export function Organization() {
  const { roles, error, loading, refresh } = useRoles();
  const { getToken } = useAuth();
  const [deleteErrors, setDeleteErrors] = useState<string[]>([]);

  const handleDelete = async (role: Role) => {
    if (!window.confirm(`Delete the "${role.title}" role? This can't be undone.`)) return;

    setDeleteErrors([]);
    const result = await RoleService.deleteRole(role.id, await getToken());
    if (result.success) {
      await refresh();
    } else {
      setDeleteErrors(result.errors);
    }
  };

  if (loading) return <p>Loading organization…</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <>
      <section>
        <h1>Leadership and Management</h1>
        <table className={styles.table}>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td className={styles.roleName}>{r.title}</td>
                <td>
                  {r.employee?.firstName} {r.employee?.lastName}
                </td>
                <Show when={{ role: ADMIN_ROLE }}>
                  <td>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => handleDelete(r)}
                    >
                      Delete
                    </button>
                  </td>
                </Show>
              </tr>
            ))}
          </tbody>
        </table>
        {deleteErrors.map((m) => (
          <p className={styles.error} key={m}>{m}</p>
        ))}
      </section>

      <Show when="signed-in" fallback={<SignInPrompt action="add roles" />}>
        <AddRoleForm onRoleAdded={refresh} />
      </Show>
    </>
  );
}