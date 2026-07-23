import express from 'express';
import { getSystemSettings } from '../controllers/settings.controller.js';
import { verifyToken, verifyAdmin } from '../utils/verifyUser.js';

const router = express.Router();

router.get('/system', getSystemSettings);

export default router;
