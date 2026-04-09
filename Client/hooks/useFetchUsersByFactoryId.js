import { useEffect, useState } from "react";
import UserService from "../services/UserService";

const useFetchUsersByFactoryId = (refreshTrigger = 0) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const users = await UserService.getUsers({ role: 'user' });
        // Sadece aktif kullanıcıları filtrele
        const activeUsers = users.filter(user => user.isActive !== false);
        setUsers(activeUsers);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [refreshTrigger]);

  return { users, loading };
};

export default useFetchUsersByFactoryId;
