/* Arranque de la API y middlewares globales.
   La estructura es: db.js (conexión) · models/ · controllers/ · routes/ · middlewares/ */

import dotenv from 'dotenv';
// dotenv.config() lee el archivo .env y carga sus valores en process.env (MONGODB_URI, PORT…)
dotenv.config();

import cors from 'cors';
import express from 'express';
import morgan from 'morgan';

import { connectDb, DB_NAME } from './db.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import authRouter from './routes/auth.js';
import roomsRouter from './routes/rooms.js';
import { getJwtSecret } from './utils/jwt.js';

const port = Number(process.env.PORT) || 3001;
const app = express();

// Permite que la web (otro origen, p. ej. localhost:5173) llame a esta API
app.use(cors());
// Registra cada petición en consola (método, ruta, estado, tiempo)
app.use(morgan('dev'));
// Convierte el cuerpo JSON de POST y PUT en req.body
app.use(express.json());

// Asegura la conexión antes de cada petición a /api (en Vercel cada invocación puede ser "en frío")
app.use('/api', async (_req, _res, next) => {
  try {
    getJwtSecret(); // avisa al arrancar si falta JWT_SECRET
    await connectDb();
    next();
  } catch (error) {
    next(error);
  }
});

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/rooms', roomsRouter);

// Después de las rutas: 404 para lo que no exista y, el último, el de errores
app.use(notFound);
app.use(errorHandler);

// En Vercel no se llama a listen(): la plataforma usa el "app" exportado.
// Solo se levanta el servidor al ejecutarlo en local (npm run api).
if (!process.env.VERCEL) {
  try {
    await connectDb();
    console.log(`Connected to MongoDB, database: ${DB_NAME}`);
    app.listen(port, () => console.log(`API lista en http://localhost:${port}`));
  } catch (error) {
    console.error('Failed to connect to MongoDB', error);
    process.exit(1);
  }
}

export default app;
