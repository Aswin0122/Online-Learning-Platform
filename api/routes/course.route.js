import express from 'express';
import { 
    getCourses, 
    getCourse, 
    createCourse, 
    updateCourse, 
    deleteCourse,
    getCoursesByCategory,
    getFeaturedCourses,
    enrollCourse,
    addToWishlist,
    removeFromWishlist,
    getWishlist,
    rateCourse,
    completeLesson,
    getCoursesByInstructor
} from '../controllers/course.controller.js';

const router = express.Router();

// Public routes
router.get('/featured', getFeaturedCourses);
router.get('/category/:category', getCoursesByCategory);

// Enrollment route (must come before /:id route)
router.post('/enroll', enrollCourse);

// Wishlist routes
router.post('/wishlist/add', addToWishlist);
router.post('/wishlist/remove', removeFromWishlist);
router.get('/wishlist/:userId', getWishlist);

// Rate course
router.post('/rate', rateCourse);
router.post('/complete-lesson', completeLesson);

// Get all and single course
router.get('/', getCourses);
router.get('/:id', getCourse);

// Get courses by instructor
router.get('/instructor/:username', getCoursesByInstructor);

// Admin routes (would need admin middleware in production)
router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

export default router;
