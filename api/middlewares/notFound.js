/* Se ejecuta cuando ninguna ruta ha respondido: devuelve 404 en JSON */

export const notFound = (req, res) => {
  res.status(404).json({ success: false, error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};
