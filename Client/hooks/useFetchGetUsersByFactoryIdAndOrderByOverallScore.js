import UserService from "../services/UserService";
import { useState, useEffect } from "react";

function useFetchUsersOrderByOverallScore(orderType, refreshTrigger = 0) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      try {
        if (orderType === "rating") {
          const result = await UserService.getUsers({ sortBy: "overallScore", sortOrder: "DESC" });
          // Sadece aktif kullanıcıları filtrele
          const activeUsers = result.filter(user => user.isActive !== false);
          setUsers(activeUsers);
        }
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, [orderType, refreshTrigger]);
  
  return { users, loading, error };
}

export default useFetchUsersOrderByOverallScore;
