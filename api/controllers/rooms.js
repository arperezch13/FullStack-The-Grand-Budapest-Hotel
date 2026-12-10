/* Controladores de habitaciones: la lógica de cada endpoint.
  Todas las respuestas usan res.status(código).json(...). Los errores se pasan a next(error)
   y los gestiona el middleware de errores (errorHandler). */

import Room from '../models/Room.js';

const RECURSO = 'Habitación';

// GET /api/rooms → lista ordenada de más cara a más barata (formato que espera el frontend)
export const getRooms = async (_req, res, next) => {
  try {
    // lean() devuelve objetos JSON simples, tal como estaban en la base de datos
    const list = await Room.find({}).sort({ price: -1 }).lean();
    res.status(200).json({ success: true, recurso: RECURSO, total: list.length, data: list });
  } catch (error) {
    next(error);
  }
};

// POST /api/rooms → crea una habitación (Mongoose la valida con el schema)
export const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, message: `${RECURSO} creada`, insertedId: room._id, data: room });
  } catch (error) {
    next(error);
  }
};

// PUT /api/rooms/:id → modifica; new devuelve el documento ya actualizado y
// runValidators hace que también se apliquen las validaciones del schema al actualizar
export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!room) {
      res.status(404).json({ success: false, error: `${RECURSO} no encontrada` });
      return;
    }
    res.status(200).json({ success: true, message: `${RECURSO} actualizada`, data: room });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/rooms/:id → elimina una habitación
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      res.status(404).json({ success: false, error: `${RECURSO} no encontrada` });
      return;
    }
    res.status(200).json({ success: true, message: `${RECURSO} eliminada`, data: room });
  } catch (error) {
    next(error);
  }
};
