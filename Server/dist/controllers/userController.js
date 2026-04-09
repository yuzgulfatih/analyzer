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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const userService_1 = require("../services/userService");
class UserController {
    constructor() {
        this.userService = new userService_1.UserService();
    }
    register(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { username, password, role, email } = req.body;
            try {
                const user = yield this.userService.register(username, password, role, email);
                return res.status(201).json(user);
            }
            catch (err) {
                return res.status(500).json({ message: err.message });
            }
        });
    }
    login(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { username, password } = req.body;
            try {
                const result = yield this.userService.login(username, password);
                return res.json(result);
            }
            catch (err) {
                return res.status(401).json({ message: err.message });
            }
        });
    }
}
exports.UserController = UserController;
