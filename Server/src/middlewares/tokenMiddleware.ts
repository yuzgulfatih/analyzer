import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
  user?: any; // Kullanıcı verisini request nesnesine ekliyoruz
}

export const tokenMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    res.status(401).json({ message: "Unauthorized" });
    return; // Bu satır önemli! Fonksiyon burada sonlanmalı.
  }

  try {
    const decoded = jwt.verify(token, "secret_key") as any;
    (req as AuthenticatedRequest).user = decoded; // request'e user bilgisi ekliyoruz
    
    // Token'dan factoryId'yi alıp req.query.factoryId olarak ekle
    if (decoded.factoryId && !req.query.factoryId) {
      req.query.factoryId = decoded.factoryId;
    }
    
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};
