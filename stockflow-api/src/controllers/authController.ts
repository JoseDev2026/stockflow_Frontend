import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { AppError } from '../utils/AppError';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      password, name, role } = req.body;
    
    if (!password || !name || !String(name).trim() || !String(password).trim()) {
      throw new AppError('Faltan campos obligatorios', 400);
    }

    const result = await authService.register(name, password, role || 'OPERATOR');
    res.status(201).json({ success: true, token: result.token, user: result.user, message: result.message, kind: result.kind });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      throw new AppError('Email y contraseña son requeridos', 400);
    }

    const result = await authService.login(email, password);
    res.json({ success: true, token: result.token, user: result.user });
  } catch (error) {
    next(error);
  }
};