import express from 'express';
import { 
    createCourseRequest,
    getAllCourseRequests,
    getPendingCourseRequests,
    updateCourseRequestStatus,
    deleteCourseRequest
} from '../controllers/courseRequest.controller.js';

const router = express.Router();

// Submit a course request (public)
router.post('/', createCourseRequest);

// Get all requests (admin)
router.get('/all', getAllCourseRequests);

// Get pending requests (admin)
router.get('/pending', getPendingCourseRequests);

// Update request status (admin)
router.put('/:id/status', updateCourseRequestStatus);

// Delete request (admin)
router.delete('/:id', deleteCourseRequest);

export default router;
