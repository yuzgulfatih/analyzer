import UserService from "../services/UserService";
import { useState, useEffect } from "react";

function useFetchAdminsOrderByOverallScore(orderType, refreshTrigger = 0) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      try {
        if (orderType === "rating") {
          const result = await UserService.getUsers({ role: "admin", sortBy: "overallScore", sortOrder: "DESC" });
          // Sadece aktif admin'leri filtrele
          const activeAdmins = result.filter(admin => admin.isActive !== false);
          setAdmins(activeAdmins);
        }
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, [orderType, refreshTrigger]);
  
  return { admins, loading, error };
}

export default useFetchAdminsOrderByOverallScore;
