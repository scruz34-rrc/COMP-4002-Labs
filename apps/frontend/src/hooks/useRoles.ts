import { useCallback, useEffect, useState } from "react";
import * as RoleRepo from "../apis/roleRepo";
import type { Role } from "../types/role";

export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    try {
      const data = await RoleRepo.getRoles();
      setRoles(data);
      setError(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { roles, error, loading, refresh };
}