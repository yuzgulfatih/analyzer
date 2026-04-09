import { useState } from "react";
import UserService from "../services/UserService";

const useUpdateUser = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const updateUser = async (userId, name, surname, username, email, password, role, image, factoryId) => {
    console.log(userId, name, surname, username, email, password, role, image, factoryId);
    try {
      setLoading(true);
      const response = await UserService.updateUser(
        userId,
        name,
        surname,
        username,
        email,
        password,
        role,
        image,
        factoryId
      );
      setSuccessMessage(response.message);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { updateUser, loading, error, successMessage };
};

export default useUpdateUser;
