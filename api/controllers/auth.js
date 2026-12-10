/* Controladores de autenticación: login y "quién soy". */

import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken } from '../utils/jwt.js';

// Mismo mensaje para email inexistente y contraseña errónea: así no se revela qué emails existen
const BAD_CREDENTIALS = 'Email o contraseña incorrectos';

// POST /api/auth/login  { email, password } → { token, user }
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      res.status(400).json({ success: false, error: 'email y password son obligatorios' });
      return;
    }

    // Se pide explícitamente el hash (por defecto no se devuelve)
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');

    // bcrypt.compare cifra la contraseña recibida y la compara con el hash guardado
    const isValid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!isValid) {
      res.status(401).json({ success: false, error: BAD_CREDENTIALS });
      return;
    }

    // user.toJSON() ya elimina passwordHash
    res.status(200).json({ success: true, token: signToken(user), user: user.toJSON() });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me → usuario actual (requireAuth ya ha leído el token y dejado req.auth)
export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) {
      // El token es válido pero el usuario ya no existe (p. ej. borrado)
      res.status(401).json({ success: false, error: 'Usuario no encontrado' });
      return;
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
