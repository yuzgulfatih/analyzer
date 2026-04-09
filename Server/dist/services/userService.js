"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userEntity_1 = require("../entities/userEntity");
const userRepository_1 = require("../repositories/userRepository");
class UserService {
    constructor() {
        this.userRepository = new userRepository_1.UserRepository;
    }
    register(username, password, role, email) {
        return __awaiter(this, void 0, void 0, function* () {
            const hashedPassword = yield bcrypt_1.default.hash(password, 10);
            const user = new userEntity_1.User();
            user.username = username;
            user.password = hashedPassword;
            user.role = role;
            user.email = email;
            return yield this.userRepository.saveUser(user);
        });
    }
    login(username, password) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepository.findUserByName(username);
            if (!user)
                throw new Error("User not found");
            const isValid = yield bcrypt_1.default.compare(password, user.password);
            if (!isValid)
                throw new Error("Invalid credentials");
            const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, "secret_key", { expiresIn: "1h" });
            return { token, role: user.role };
        });
    }
}
exports.UserService = UserService;
