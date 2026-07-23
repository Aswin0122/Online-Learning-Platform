import express from 'express';
import {
    createPaymentOrder,
    verifyPayment,
    getPaymentDetails
} from '../controllers/payment.controller.js';

const router = express.Router();

// Create payment order
router.post('/create-order', createPaymentOrder);

// Verify payment
router.post('/verify', verifyPayment);

// Get payment details
router.get('/:orderId', getPaymentDetails);

export default router;
