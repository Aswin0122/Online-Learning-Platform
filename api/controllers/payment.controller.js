import Course from '../models/course.model.js';
import User from '../models/user.model.js';
import razorpay from '../utils/razorpay.js';

// Create payment order for course enrollment
export const createPaymentOrder = async (req, res) => {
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

        // If course is free (0 INR), enroll directly
        if (course.price === 0 || course.price === 0.00) {
            user.enrolledCourses.push(courseId);
            await user.save();

            course.students = (course.students || 0) + 1;
            await course.save();

            return res.status(200).json({
                message: 'Successfully enrolled in free course',
                course,
                user,
                freeCourse: true
            });
        }

        // Convert price to paise (Razorpay uses smallest currency unit)
        const amountInPaise = Math.round(course.price * 100);

        // Create Razorpay order
        const options = {
            amount: amountInPaise,
            currency: course.currency || 'INR',
            receipt: `course_${courseId}_user_${userId}_${Date.now()}`,
            notes: {
                courseId: courseId.toString(),
                userId: userId.toString(),
                courseTitle: course.title
            }
        };

        const order = await razorpay.orders.create(options);

        res.status(200).json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            course: {
                _id: course._id,
                title: course.title,
                price: course.price,
                currency: course.currency
            },
            user: {
                _id: user._id,
                name: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Error creating payment order:', error);
        res.status(500).json({ message: error.message });
    }
};

// Verify payment and enroll user
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, userId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !courseId || !userId) {
            return res.status(400).json({ message: 'All payment details are required' });
        }

        // Verify signature
        const crypto = await import('crypto');
        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (generatedSignature !== razorpay_signature) {
            return res.status(400).json({ message: 'Invalid payment signature' });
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

        // Increment students count
        course.students = (course.students || 0) + 1;
        await course.save();

        res.status(200).json({
            message: 'Payment successful and enrolled in course',
            course,
            user,
            paymentId: razorpay_payment_id,
            orderId: razorpay_order_id
        });
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get payment details
export const getPaymentDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        const payment = await razorpay.orders.fetch(orderId);

        res.status(200).json(payment);
    } catch (error) {
        console.error('Error fetching payment details:', error);
        res.status(500).json({ message: error.message });
    }
};
