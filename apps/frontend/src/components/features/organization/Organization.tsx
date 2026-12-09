import { Show } from "@clerk/react";
import { useRoles } from "../../../hooks/useRoles";
import { AddRoleForm } from "./AddRoleForm";
import { SignInPrompt } from "../../common/sign-in-prompt/SignInPrompt";
import styles from "../Features.module.css";

export function Organization() {
  const { roles, error, loading, refresh } = useRoles();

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
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Show when="signed-in" fallback={<SignInPrompt action="add roles" />}>
        <AddRoleForm onRoleAdded={refresh} />
      </Show>
    </>
  );
}