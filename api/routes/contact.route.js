import express from 'express';
import { 
    submitContact, 
    getContacts, 
    updateContactStatus,
    deleteContact 
} from '../controllers/contact.controller.js';
import { verifyToken, verifyAdmin } from '../utils/verifyUser.js';

const router = express.Router();

// Public route - submit contact form
router.post('/', submitContact);

// Admin routes
router.get('/', verifyToken, verifyAdmin, getContacts);
router.put('/:id/status', verifyToken, verifyAdmin, updateContactStatus);
router.delete('/:id', verifyToken, verifyAdmin, deleteContact);

export default router;
