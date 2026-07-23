import express from 'express';
import { signin, signup, google, createInstructor, createStudent, createAdmin, resetPassword, changePassword } from '../controllers/auth.controller.js';
import { verifyToken, verifyAdmin } from '../utils/verifyUser.js';

const router = express.Router();

// Student signup
router.post("/signup", signup)

// Student signin
router.post("/signin", signin)

// Google OAuth
router.post("/google", google)

// Admin creates instructor (protected route)
router.post("/create-instructor", verifyToken, verifyAdmin, createInstructor)

// Admin creates student (protected route)
router.post("/create-student", verifyToken, verifyAdmin, createStudent)

// Admin creates admin (protected route)
router.post("/create-admin", verifyToken, verifyAdmin, createAdmin)

// Reset password
router.post("/reset-password", resetPassword)

// Change password
router.post("/change-password", changePassword)

export default router;
