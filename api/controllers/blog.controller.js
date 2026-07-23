import Blog from '../models/blog.model.js';

// Create blog post (instructor only)
export const createBlog = async (req, res, next) => {
    try {
        const { title, excerpt, content, category, image } = req.body;
        const userId = req.user?.id || req.body.userId;
        const authorName = req.user?.username || req.body.authorName;

        if (!userId || !title || !excerpt || !content || !category || !image) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const blog = new Blog({
            title,
            excerpt,
            content,
            category,
            image,
            author: authorName,
            authorId: userId,
        });

        await blog.save();
        res.status(201).json({ message: 'Blog post created successfully', blog });
    } catch (error) {
        next(error);
    }
};

// Get all published blogs
export const getBlogs = async (req, res, next) => {
    try {
        const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        next(error);
    }
};

// Get single blog post
export const getBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        res.status(200).json(blog);
    } catch (error) {
        next(error);
    }
};

// Get blogs by author
export const getBlogsByAuthor = async (req, res, next) => {
    try {
        const blogs = await Blog.find({ authorId: req.params.authorId, published: true }).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        next(error);
    }
};

// Get blogs by category
export const getBlogsByCategory = async (req, res, next) => {
    try {
        const blogs = await Blog.find({ category: req.params.category, published: true }).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        next(error);
    }
};

// Update blog (author only)
export const updateBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        const userId = req.user?.id || req.body.userId;
        if (blog.authorId.toString() !== userId) {
            return res.status(403).json({ message: 'You can only update your own blogs' });
        }

        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({ message: 'Blog updated successfully', blog: updatedBlog });
    } catch (error) {
        next(error);
    }
};

// Delete blog (author only)
export const deleteBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        const userId = req.user?.id || req.body.userId;
        if (blog.authorId.toString() !== userId) {
            return res.status(403).json({ message: 'You can only delete your own blogs' });
        }

        await Blog.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Blog deleted successfully' });
    } catch (error) {
        next(error);
    }
};
