import { prisma } from '../config/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret';
const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD || '1234567890';

function buildEmailFromName(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');

  return normalized ? `${normalized}@test.com` : '';
}

export const authService = {
  async register(name: string, password: string, role: string) {
    const cleanName = name.trim().replace(/\s+/g, ' ');

    if (cleanName.length < 3) {
      throw new AppError(
        'El nombre debe tener al menos 3 caracteres',
        400
      );
    }

    const email = buildEmailFromName(cleanName);

    if (!email) {
      throw new AppError('El nombre no es válido para generar un email', 400);
    }

    const existingName = await prisma.user.findFirst({ where: { name: cleanName } });
    if (existingName) {
      throw new AppError(
        'Ese nombre de usuario ya existe. Debe escoger otro.',
        409
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      throw new AppError(
        'Ese nombre de usuario ya existe. Debe escoger otro.',
        409
      );
    }

    const finalRole = role === 'ADMIN' && password === ADMIN_PASSWORD ? 'ADMIN' : 'OPERATOR';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name: cleanName, role: finalRole }
    });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    let message = 'Cuenta creada';
    let kind: 'success' | 'info' = 'success';

    if (finalRole === 'ADMIN') {
      message = 'Bienvenido administrador';
    } else if (role === 'ADMIN' && password !== ADMIN_PASSWORD) {
      message =
        'No se pudo crear la cuenta como ADMIN porque la contraseña no cumple los requisitos. Se creará como OPERADOR.';
      kind = 'info';
    }

    return {
      token,
      message,
      kind,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError('Credenciales inválidas', 401);

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) throw new AppError('Credenciales inválidas', 401);

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }
};