import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const roleGuard = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;

    if (!userRole || !roles.includes(userRole)) {
      return next(new AppError('Acceso denegado. No tienes permisos.', 403));
    }
    
    next();
  };
};