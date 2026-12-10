/* Modelo de usuario (personal del hotel). Guarda el HASH de la contraseña, nunca la contraseña en claro. */

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'name es obligatorio'], trim: true },
  email: {
    type: String,
    required: [true, 'email es obligatorio'],
    unique: true, // no puede haber dos usuarios con el mismo email
    lowercase: true, // se guarda siempre en minúsculas para comparar sin problemas
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email con formato inválido'],
  },
  // select:false → las consultas NO devuelven este campo salvo que se pida con .select('+passwordHash')
  passwordHash: { type: String, required: [true, 'passwordHash es obligatorio'], select: false },
  role: {
    type: String,
    enum: { values: ['admin', 'staff'], message: 'role debe ser admin o staff' },
    default: 'staff',
  },
});

// Segunda barrera: aunque se cargara el hash, al convertir a JSON se elimina
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

export default mongoose.model('User', userSchema, 'Users');
