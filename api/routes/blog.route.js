import express from 'express';
import {
    createBlog,
    getBlogs,
    getBlog,
    getBlogsByAuthor,
    getBlogsByCategory,
    updateBlog,
    deleteBlog
} from '../controllers/blog.controller.js';

const router = express.Router();

// Public routes
router.get('/', getBlogs);
router.get('/:id', getBlog);
router.get('/author/:authorId', getBlogsByAuthor);
router.get('/category/:category', getBlogsByCategory);

// Instructor routes
router.post('/', createBlog);
router.put('/:id', updateBlog);
router.delete('/:id', deleteBlog);

export default router;
