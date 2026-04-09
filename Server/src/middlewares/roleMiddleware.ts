import { Request, Response, NextFunction } from "express";

export const roleMiddleware = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any)["user"]; //burada sıkıntı çıkabilir
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ message: "Forbidden: Access Denied" });
      return;
    }
    next();
  };
};
