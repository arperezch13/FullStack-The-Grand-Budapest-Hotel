/* Utilidades para el token JWT: leer el secreto y firmar tokens. */

import jwt from 'jsonwebtoken';

// El token caduca a las 8 horas: pasado ese tiempo hay que volver a iniciar sesión
export const TOKEN_EXPIRES_IN = '8h';

// El secreto sirve para firmar y verificar los tokens. Si falta, se avisa con un error claro
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('Falta la variable de entorno JWT_SECRET (defínela en .env o en Vercel)');
    error.statusCode = 500;
    throw error;
  }
  return secret;
}

// Crea un token con el id y el rol del usuario (nunca se mete la contraseña dentro)
export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: TOKEN_EXPIRES_IN });
