import { useEffect, useState } from "react";
import UserService from "../services/UserService";

const useFetchAdminsByFactoryId = (refreshTrigger = 0) => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const admins = await UserService.getAdmins();
        // Sadece aktif admin'leri filtrele
        const activeAdmins = admins.filter(admin => admin.isActive !== false);
        setAdmins(activeAdmins);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [refreshTrigger]);

  return { admins, loading };
};

export default useFetchAdminsByFactoryId;
