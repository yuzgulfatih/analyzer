import { useState } from "react";
import UserService from "../services/UserService";

const useAddUser = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const addUser = async (name, surname, username, password, email, role, image, factoryId) => {
    setLoading(true);
    setError(null);
    setSuccessMessage("");

    try {
      const response = await UserService.createUser(
        name,
        surname,
        username,
        password,
        email,
        role,
        image,
        factoryId
      );
      setSuccessMessage("Kullanıcı başarıyla eklendi!");
      return response.data;
    } catch (err) {
      setError("Kullanıcı eklenirken bir hata oluştu. Lütfen tekrar deneyin.");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addUser, loading, error, successMessage };
};

export default useAddUser;
