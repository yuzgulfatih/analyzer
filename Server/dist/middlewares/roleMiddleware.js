"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roleMiddleware = void 0;
const roleMiddleware = (roles) => {
    return (req, res, next) => {
        const user = req["user"]; //burada sıkıntı çıkabilir
        if (!user || !roles.includes(user.role)) {
            res.status(403).json({ message: "Forbidden: Access Denied" });
            return;
        }
        next();
    };
};
exports.roleMiddleware = roleMiddleware;
