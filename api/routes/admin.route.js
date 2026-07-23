import express from 'express';
import { getAdminStats } from '../controllers/admin.controller.js';
import { verifyToken } from '../utils/verifyUser.js';

const router = express.Router();

router.get('/stats', verifyToken, getAdminStats);

export default router;
