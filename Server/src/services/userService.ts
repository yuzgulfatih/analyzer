import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../entities/userEntity";
import { UserRepository } from "../repositories/userRepository";

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository('');
  }

  async register(factoryId: string, username: string, name: string, surname: string, password: string, role: string, email: string, image?: string) {
    // Kullanıcıyı ana veritabanına kaydet
    const mainUserRepository = new UserRepository(''); // Ana veritabanı
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User();
    user.username = username;
    user.name = name;
    user.surname = surname;
    user.password = hashedPassword;
    user.role = role;
    user.email = email;
    user.factoryId = factoryId;
    user.image = image || "";

    return await mainUserRepository.save(user);
  }

  async login(username: string, password: string) {
    // Önce ana veritabanından kullanıcıyı bul
    const mainUserRepository = new UserRepository(''); // Ana veritabanı
    const user = await mainUserRepository.findUserByName(username);
    if (!user) throw new Error("User not found");

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) throw new Error("Invalid credentials");

    // Kullanıcının factoryId'sini kullan (parametre olarak gelen factoryId'yi değil)
    const userFactoryId = user.factoryId;
    
    const token = jwt.sign({ id: user.id, role: user.role, factoryId: userFactoryId, email: user.email }, "secret_key", { expiresIn: "1h" });
    return { token, name: user.name, surname: user.surname, role: user.role, factoryId: userFactoryId, userId: user.id, email: user.email };
  }

  async getUsersByFactoryId(factoryId: string, role?: string, sortBy?: 'username' | 'overallScore', sortOrder?: 'ASC' | 'DESC') {
    const userRepository = new UserRepository('');
    return await userRepository.getUsersByFactoryId(factoryId, role, sortBy, sortOrder);
  }

  async updateUserById(userId: string, updateData: Partial<User>) {
    const userRepository = new UserRepository(''); // Ana veritabanı
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    return await userRepository.updateUserById(Number(userId), updateData);
  }

  async deleteUser(userId: number) {
    const userRepository = new UserRepository(''); // Ana veritabanı
    return await userRepository.deleteUser(userId);
  }

  async softDeleteUser(factoryId: string, userId: number) {
    const userRepository = new UserRepository(''); // Ana veritabanı
    console.log(`Soft deleting user ${userId} - setting isActive = false`);
    return await userRepository.update(userId, { isActive: false });
  }
}
