import express from 'express';
import { test, getInstructors, getStudents, getAllUsers, deleteUser, updateUser, getUser, getStudentDetails } from '../controllers/user.controller.js';
import { verifyToken } from '../utils/verifyUser.js';

const router = express.Router();

router.get('/test', test);
router.get('/instructors', getInstructors);
router.get('/students', getStudents);
router.get('/all', getAllUsers);
router.get('/get-details/:id', verifyToken, getStudentDetails);
router.get('/:id', getUser);
router.put('/:id', verifyToken, updateUser);
router.delete('/:id', verifyToken, deleteUser);

export default router;
