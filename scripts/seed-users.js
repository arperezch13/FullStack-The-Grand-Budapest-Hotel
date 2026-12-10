/* Crea (o actualiza) los 3 usuarios de la app en la base de datos a la que apunte MONGODB_URI.
   Uso:  npm run seed:users
   Las contraseñas NO están en el código: se leen de SEED_PASSWORD_1, _2 y _3 del archivo .env.
   Es seguro ejecutarlo varias veces: si el email ya existe se actualiza (upsert), no se duplica. */

import dotenv from 'dotenv';
dotenv.config(); // carga .env (MONGODB_URI y las contraseñas)

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

import { connectDb, DB_NAME } from '../api/db.js';
import User from '../api/models/User.js';

// Usuarios temáticos de la película. "passwordVar" indica en qué variable de entorno está su contraseña
const USERS = [
  { name: 'Gustave H.', email: 'gustave@grandbudapest.com', role: 'admin', passwordVar: 'SEED_PASSWORD_1' },
  { name: 'Zero Moustafa', email: 'zero@grandbudapest.com', role: 'staff', passwordVar: 'SEED_PASSWORD_2' },
  { name: 'Agatha', email: 'agatha@grandbudapest.com', role: 'staff', passwordVar: 'SEED_PASSWORD_3' },
];

const MIN_PASSWORD_LENGTH = 8;
const SALT_ROUNDS = 10; // coste del cifrado bcrypt: más alto = más seguro pero más lento

async function main() {
  // 1. Comprobar ANTES de tocar la base de datos que todas las contraseñas existen
  const missing = USERS.filter(({ passwordVar }) => (process.env[passwordVar] ?? '').length < MIN_PASSWORD_LENGTH);
  if (missing.length) {
    throw new Error(
      `Faltan contraseñas en .env o son demasiado cortas (mínimo ${MIN_PASSWORD_LENGTH} caracteres): ` +
        missing.map((u) => u.passwordVar).join(', '),
    );
  }

  await connectDb();
  console.log(`Conectado a la base de datos "${DB_NAME}"`);

  // 2. Crear o actualizar cada usuario
  for (const { name, email, role, passwordVar } of USERS) {
    // Solo se guarda el hash; la contraseña en claro nunca se almacena
    const passwordHash = await bcrypt.hash(process.env[passwordVar], SALT_ROUNDS);

    await User.findOneAndUpdate(
      { email }, // se busca por email…
      { name, email, role, passwordHash }, // …y se crean/actualizan sus datos
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    // Solo se muestra el email, nunca la contraseña
    console.log(`  ✔ ${email} (${role})`);
  }
  console.log(`Listo: ${USERS.length} usuarios creados o actualizados.`);
}

main()
  .catch((error) => {
    console.error('Error:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect()); // cierra la conexión para que el script termine
