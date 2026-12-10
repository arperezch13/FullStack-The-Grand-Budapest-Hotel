/* Rutas de /api/auth */

import { Router } from 'express';
import { login, me } from '../controllers/auth.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = Router();

router.post('/login', login); // pública
router.get('/me', requireAuth, me); // necesita token

export default router;
