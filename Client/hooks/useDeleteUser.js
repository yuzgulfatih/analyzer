import { useState } from "react";
import UserService from "../services/UserService";

const useDeleteUser = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const deleteUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await UserService.deleteUser(userId);
      setSuccessMessage(response.message || "User deleted successfully.");
    } catch (err) {
      setError("Error deleting user");
      console.error("Error deleting user:", err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteUser, loading, error, successMessage };
};

export default useDeleteUser;
