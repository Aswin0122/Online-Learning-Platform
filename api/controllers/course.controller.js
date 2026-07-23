import Course from '../models/course.model.js';
import User from '../models/user.model.js';
import Enrollment from '../models/enrollment.model.js';

// Get all courses
export const getCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isPublished: true });
        
        // Ensure all courses have required fields with defaults
        const coursesWithDefaults = courses.map(course => ({
            _id: course._id,
            title: course.title,
            description: course.description,
            instructor: course.instructor,
            category: course.category,
            level: course.level || 'Beginner',
            duration: course.duration || '8 weeks',
            lessons: course.lessons || 12,
            rating: course.rating || 4.5,
            reviews: course.reviews || 0,
            price: course.price || 99.99,
            students: course.students || 0,
            image: course.image,
            isPublished: course.isPublished,
            createdAt: course.createdAt,
            updatedAt: course.updatedAt,
        }));
        
        res.status(200).json(coursesWithDefaults);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get single course
export const getCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create new course (admin)
export const createCourse = async (req, res) => {
    try {
        console.log('[COURSE CREATE] Received request body:', JSON.stringify(req.body));
        console.log('[COURSE CREATE] Missing fields check:', {
            title: !req.body.title,
            description: !req.body.description,
            instructor: !req.body.instructor,
            category: !req.body.category,
            price: req.body.price === undefined || req.body.price === '',
            image: !req.body.image
        });
        
        // Additional validation logging
        if (!req.body.image) {
            console.log('[COURSE CREATE] WARNING: image is empty or undefined');
        }
        if (!req.body.category) {
            console.log('[COURSE CREATE] WARNING: category is empty or undefined');
        }
        
        const course = await Course.create(req.body);
        console.log('[COURSE CREATE] Success - created course:', course._id);
        res.status(201).json(course);
    } catch (error) {
        console.error('[COURSE CREATE] Error:', error.message);
        console.error('[COURSE CREATE] Error name:', error.name);
        console.error('[COURSE CREATE] Error kind:', error.kind);
        console.error('[COURSE CREATE] Error path:', error.path);
        console.error('[COURSE CREATE] Full error object:', JSON.stringify(error));
        res.status(400).json({ message: error.message });
    }
};

// Update course (admin)
export const updateCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.status(200).json(course);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete course (admin)
export const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.status(200).json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get courses by category
export const getCoursesByCategory = async (req, res) => {
    try {
        const courses = await Course.find({ 
            category: req.params.category,
            isPublished: true 
        });
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get featured courses
export const getFeaturedCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isPublished: true })
            .sort({ rating: -1, students: -1 })
            .limit(6);
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Enroll user in course
export const enrollCourse = async (req, res) => {
    try {
        const { courseId, userId } = req.body;
        
        if (!courseId || !userId) {
            return res.status(400).json({ message: 'Course ID and User ID are required' });
        }

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user is already enrolled
        if (user.enrolledCourses.includes(courseId)) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        // Add course to user's enrolled courses
        user.enrolledCourses.push(courseId);
        await user.save();

        // Create Enrollment record
        await Enrollment.create({
            userId,
            courseId,
            status: 'enrolled',
        });

        // Increment students count
        course.students = (course.students || 0) + 1;
        await course.save();

        res.status(200).json({ message: 'Successfully enrolled in course', course, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mark lesson as complete and handle course completion
export const completeLesson = async (req, res) => {
    try {
        const { courseId, userId, lessonIndex } = req.body;

        if (!courseId || !userId || lessonIndex === undefined) {
            return res.status(400).json({ message: 'Course ID, User ID and Lesson Index are required' });
        }

        const enrollment = await Enrollment.findOne({ userId, courseId });
        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Add lesson index if not already completed
        if (!enrollment.completedLessons.includes(lessonIndex)) {
            enrollment.completedLessons.push(lessonIndex);
        }

        // Check if all lessons are completed
        const totalLessons = course.content?.length || 0;
        if (enrollment.completedLessons.length >= totalLessons && totalLessons > 0) {
            enrollment.status = 'completed';
            enrollment.completedAt = new Date();
            // In a real app, you might generate a certificate URL here (e.g., S3 link)
            enrollment.certificateUrl = `/api/certificate/generate?userId=${userId}&courseId=${courseId}`;
        }

        await enrollment.save();
        res.status(200).json({ 
            message: enrollment.status === 'completed' ? 'Course completed!' : 'Lesson marked as complete', 
            enrollment 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add to wishlist
export const addToWishlist = async (req, res) => {
    try {
        const { courseId, userId } = req.body;
        
        if (!courseId || !userId) {
            return res.status(400).json({ message: 'Course ID and User ID are required' });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.wishlist.includes(courseId)) {
            return res.status(400).json({ message: 'Course already in wishlist' });
        }

        user.wishlist.push(courseId);
        await user.save();

        res.status(200).json({ message: 'Added to wishlist', wishlist: user.wishlist });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove from wishlist
export const removeFromWishlist = async (req, res) => {
    try {
        const { courseId, userId } = req.body;
        
        if (!courseId || !userId) {
            return res.status(400).json({ message: 'Course ID and User ID are required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.wishlist = user.wishlist.filter(id => id.toString() !== courseId);
        await user.save();

        res.status(200).json({ message: 'Removed from wishlist', wishlist: user.wishlist });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get user wishlist
export const getWishlist = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const user = await User.findById(userId).populate('wishlist');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(user.wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rate a course
export const rateCourse = async (req, res) => {
    try {
        const { courseId, userId, rating } = req.body;
        
        if (!courseId || !userId || !rating) {
            return res.status(400).json({ message: 'Course ID, User ID and Rating are required' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Calculate new average rating
        const currentRating = course.rating || 0;
        const currentReviews = course.reviews || 0;
        const newReviews = currentReviews + 1;
        const newRating = ((currentRating * currentReviews) + rating) / newReviews;

        course.rating = Math.round(newRating * 10) / 10;
        course.reviews = newReviews;
        await course.save();

        res.status(200).json({ message: 'Rating submitted', rating: course.rating, reviews: course.reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get courses by instructor
export const getCoursesByInstructor = async (req, res) => {
    try {
        const { username } = req.params;
        const courses = await Course.find({ instructor: username });
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
