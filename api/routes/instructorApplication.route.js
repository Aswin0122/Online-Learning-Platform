import express from 'express';
import {
    applyAsInstructor,
    getApplications,
    getPendingApplications,
    approveApplication,
    rejectApplication,
    getUserApplicationStatus
} from '../controllers/instructorApplication.controller.js';

const router = express.Router();

// Student applies to become instructor
router.post('/apply', applyAsInstructor);

// Get user's application status
router.post('/status', getUserApplicationStatus);

// Admin routes
router.get('/all', getApplications);
router.get('/pending', getPendingApplications);
router.put('/approve/:id', approveApplication);
router.put('/reject/:id', rejectApplication);

export default router;
