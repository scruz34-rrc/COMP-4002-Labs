import { useEffect, useState } from "react";
import * as RoleRepo from "../apis/roleRepo";
import type { Role } from "../types/role";

export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const fetchRoles = async () => {
    try {
      const data = await RoleRepo.getRoles();
      setRoles(data);
    } catch (err) {
      setError(`${err instanceof Error ? err.message : err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return { roles, error, loading, refresh: fetchRoles };
}