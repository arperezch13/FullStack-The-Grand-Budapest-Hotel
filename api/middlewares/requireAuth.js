/* Middleware que protege rutas: exige un token JWT válido.
   El cliente lo envía en la cabecera:  Authorization: Bearer <token> */

import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwt.js';

export const requireAuth = (req, res, next) => {
  // 1. Leer la cabecera Authorization
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ success: false, error: 'Token no proporcionado' });
    return;
  }

  try {
    // 2. Verificar la firma y la caducidad. Si no son válidas, jwt.verify lanza un error
    req.auth = jwt.verify(token, getJwtSecret()); // { id, role, iat, exp }
    next();
  } catch (error) {
    // Falta JWT_SECRET: es un fallo del servidor (500), no del usuario
    if (error.statusCode) return next(error);
    res.status(401).json({ success: false, error: 'Token inválido o caducado' });
  }
};
