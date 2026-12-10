/* Middleware de errores global (Express lo reconoce por tener 4 parámetros).
   - Error de validación de Mongoose o id inválido → 400
   - Cualquier otro error inesperado → 500 */

export const errorHandler = (err, _req, res, next) => {
  // Si ya se empezó a responder, Express debe cerrar la conexión
  if (res.headersSent) return next(err);

  // Datos que no cumplen el schema (required, min, match…)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, error: messages.join('. '), details: messages });
  }

  // El id no tiene formato de ObjectId de MongoDB
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, error: 'ID inválido' });
  }

  // Error con código propio (por ejemplo 401) o error interno del servidor (500)
  const status = err.statusCode || 500;
  if (status === 500) console.error('Error interno:', err);
  // En los 500 no se enseñan detalles internos al cliente
  res.status(status).json({ success: false, error: status === 500 ? 'Error interno del servidor' : err.message });
};
