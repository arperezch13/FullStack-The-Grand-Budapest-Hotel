/* Conexión a MongoDB Atlas con Mongoose.
  La conexión se guarda en una variable global para reutilizarla: en Vercel (serverless)
   el código puede ejecutarse muchas veces y no queremos abrir una conexión nueva en cada petición. */

import dns from 'node:dns';
import mongoose from 'mongoose';

// Algunas redes rechazan la consulta DNS de mongodb+srv: se usa el DNS de Google
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Nombre de la base de datos de la app
export const DB_NAME = 'GHBudapestRoom';

// "cache" sobrevive entre peticiones mientras la función serverless siga "caliente"
const cache = (globalThis.__mongooseCache ??= { promise: null });

export function connectDb() {
  // Si ya hay una conexión (o se está creando), se reutiliza
  if (cache.promise) return cache.promise;

  const uri = process.env.MONGODB_URI;
  if (!uri) return Promise.reject(new Error('Falta la variable de entorno MONGODB_URI'));

  // Conexión explícita con mongoose.connect indicando la base de datos
  cache.promise = mongoose.connect(uri, { dbName: DB_NAME }).catch((error) => {
    cache.promise = null; // si falla, la siguiente petición lo vuelve a intentar
    throw error;
  });
  return cache.promise;
}
