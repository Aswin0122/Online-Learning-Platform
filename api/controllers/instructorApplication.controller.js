import InstructorApplication from '../models/instructorApplication.model.js';
import User from '../models/user.model.js';

// Student applies to become an instructor
export const applyAsInstructor = async (req, res, next) => {
    try {
        const { bio, expertise, qualifications, experience } = req.body;
        const userId = req.user?.id || req.body.userId;

        if (!userId) {
            return res.status(400).json({ message: 'User ID is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user already has a pending application
        const existingApp = await InstructorApplication.findOne({ userId, status: 'Pending' });
        if (existingApp) {
            return res.status(400).json({ message: 'You already have a pending application' });
        }

        const application = new InstructorApplication({
            userId,
            username: user.username,
            email: user.email,
            bio,
            expertise,
            qualifications,
            experience,
        });

        await application.save();
        res.status(201).json({ message: 'Application submitted successfully', application });
    } catch (error) {
        next(error);
    }
};

// Get all instructor applications (admin only)
export const getApplications = async (req, res, next) => {
    try {
        const applications = await InstructorApplication.find().sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        next(error);
    }
};

// Get pending applications
export const getPendingApplications = async (req, res, next) => {
    try {
        const applications = await InstructorApplication.find({ status: 'Pending' }).sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        next(error);
    }
};

// Approve instructor application (admin only)
export const approveApplication = async (req, res, next) => {
    try {
        const { id } = req.params;

        const application = await InstructorApplication.findById(id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Update user role to instructor
        await User.findByIdAndUpdate(
            application.userId,
            {
                role: 'instructor',
                bio: application.bio,
                expertise: application.expertise,
                isVerified: true
            }
        );

        // Update application status
        application.status = 'Approved';
        await application.save();

        res.status(200).json({ message: 'Application approved successfully', application });
    } catch (error) {
        next(error);
    }
};

// Reject instructor application (admin only)
export const rejectApplication = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const application = await InstructorApplication.findById(id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        application.status = 'Rejected';
        application.rejectionReason = reason || '';
        await application.save();

        res.status(200).json({ message: 'Application rejected', application });
    } catch (error) {
        next(error);
    }
};

// Get user's application status
export const getUserApplicationStatus = async (req, res, next) => {
    try {
        const userId = req.user?.id || req.body.userId;

        if (!userId) {
            return res.status(400).json({ message: 'User ID is required' });
        }

        const application = await InstructorApplication.findOne({ userId });
        if (!application) {
            return res.status(404).json({ message: 'No application found' });
        }

        res.status(200).json(application);
    } catch (error) {
        next(error);
    }
};
