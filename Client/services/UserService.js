import apiClient from "./axiosClient";

class UserService {
  async createUser(name, surname, username, password, email, role, image, factoryId) {
    const userData = {
      name: name,
      surname: surname,
      username: username,
      password: password,
      email: email,
      role: role,
      image: image,
      factoryId: factoryId,
    };
    console.log(username, password, email, role, image, factoryId);

    try {
      const response = await apiClient.post("/user/register", userData);
      console.log("Kullanıcı başarıyla oluşturuldu", response.data);
      return response.data;
    } catch (error) {
      console.error("Kullanıcı oluşturulurken hata oluştu:", error);
      throw new Error("Kullanıcı oluşturulamadı, lütfen tekrar deneyin.");
    }
  }

  async deleteUser(id) {
    if (!id) {
      throw new Error("User ID bulunamadı.");
    }
    console.log(id);
    try {
      const response = await apiClient.delete(`user/deleteUser/${id}`);
      console.log("Kullanıcı başarıyla silindi", response.data);
      return response.data;
    } catch (error) {
      console.error("Kullanıcı silinirken hata oluştu:", error);
      throw new Error("Kullanıcı silinemedi, lütfen tekrar deneyin.");
    }
  }

  // Tüm kullanıcı getirme işlemleri için tek fonksiyon
  async getUsers({ role, sortBy, sortOrder } = {}) {
    let url = "user/users";
    const params = [];
    if (role) params.push(`role=${role}`);
    if (sortBy) params.push(`sortBy=${sortBy}`);
    if (sortOrder) params.push(`sortOrder=${sortOrder}`);
    if (params.length) url += "?" + params.join("&");
    const response = await apiClient.get(url);
    return response.data;
  }

  async getAdmins() {
    return await this.getUsers({ role: 'admin' });
  }

  async updateUser(userId, name, surname, username, email, password, role, image, factoryId) {
    const response = await apiClient.put(`user/updateUser/${userId}`, {
      name,
      surname,
      username,
      email,
      password,
      image,
      role,
      factoryId,
    });
    return response.data;
  }
}

export default new UserService();
