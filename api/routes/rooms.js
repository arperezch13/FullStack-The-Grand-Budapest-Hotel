/* Rutas de /api/rooms. router.route() agrupa los métodos que comparten la misma ruta.
   Leer (GET) es público, crear, modificar y borrar exigen sesión iniciada (requireAuth). */

import { Router } from 'express';
import { createRoom, deleteRoom, getRooms, updateRoom } from '../controllers/rooms.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = Router();

// /api/rooms
router.route('/').get(getRooms).post(requireAuth, createRoom);

// /api/rooms/:id
router.route('/:id').put(requireAuth, updateRoom).delete(requireAuth, deleteRoom);

export default router;
