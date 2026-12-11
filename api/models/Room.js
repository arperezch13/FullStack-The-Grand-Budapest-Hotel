/* Modelo de habitación. Define la forma de los documentos y las validaciones. */

import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: [true, 'slug es obligatorio'],
    trim: true,
  
    match: [/^[a-z0-9-]+$/, 'slug inválido (solo minúsculas, números y guiones)'],
  },
  name: { type: String, required: [true, 'name es obligatorio'], trim: true },
  category: { type: String, required: [true, 'category es obligatorio'], trim: true },
  price: {
    type: Number,
    required: [true, 'price es obligatorio'],
    min: [0, 'price no puede ser negativo'],
  },
  description: { type: String, required: [true, 'description es obligatorio'], trim: true },
  amenities: { type: [String], default: [] }, // lista de textos
});

// Tercer parámetro: nombre EXACTO de la colección existente ("Rooms"),
export default mongoose.model('Room', roomSchema, 'Rooms');
