import { useState, useCallback, useEffect } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const isDev = process.env.NODE_ENV === 'development';

export function useDashboard() {
  const [stats, setStats] = useState(null);
  const [vaults, setVaults] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [statsRes, vaultsRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/vaults`)
      ]);
      setStats(statsRes.data);
      setVaults(vaultsRes.data);
    } catch (error) {
      if (isDev) console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return { stats, vaults, loading, refetch: fetchDashboardData };
}

export function useVaultData(id) {
  const [vault, setVault] = useState(null);
  const [guardians, setGuardians] = useState([]);
  const [oracles, setOracles] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVaultData = useCallback(async () => {
    if (!id) return;
    try {
      const [vaultRes, guardiansRes, oraclesRes, executionsRes] = await Promise.all([
        axios.get(`${API}/vaults/${id}`),
        axios.get(`${API}/guardians/${id}`),
        axios.get(`${API}/oracles/${id}`),
        axios.get(`${API}/executions/${id}`)
      ]);
      setVault(vaultRes.data);
      setGuardians(guardiansRes.data);
      setOracles(oraclesRes.data);
      setExecutions(executionsRes.data);
    } catch (error) {
      if (isDev) console.error('Vault fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVaultData();
  }, [fetchVaultData]);

  return { vault, guardians, oracles, executions, loading, refetch: fetchVaultData };
}

export function useProofOfLife() {
  const [vaults, setVaults] = useState([]);
  const [polData, setPolData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const vaultsRes = await axios.get(`${API}/vaults`);
      setVaults(vaultsRes.data);

      const polPromises = vaultsRes.data.map(vault =>
        axios.get(`${API}/proof-of-life/${vault.id}`).catch(() => null)
      );
      const polResults = await Promise.all(polPromises);
      setPolData(polResults.map(res => res?.data).filter(Boolean));
    } catch (error) {
      if (isDev) console.error('Proof of life fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCheckIn = useCallback(async (vaultId) => {
    try {
      await axios.post(`${API}/proof-of-life/checkin`, { vault_id: vaultId });
      await fetchData();
      return true;
    } catch (error) {
      if (isDev) console.error('Check-in error:', error);
      return false;
    }
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { vaults, polData, loading, handleCheckIn, refetch: fetchData };
}
