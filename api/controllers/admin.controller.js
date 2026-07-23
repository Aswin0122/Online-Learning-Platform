import User from '../models/user.model.js';
import Course from '../models/course.model.js';
import InstructorApplication from '../models/instructorApplication.model.js';

export const getAdminStats = async (req, res) => {
    try {
        const [studentCount, instructorCount, courseCount, pendingAppsCount] = await Promise.all([
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'instructor' }),
            Course.countDocuments(),
            InstructorApplication.countDocuments({ status: 'Pending' })
        ]);

        res.status(200).json({
            students: studentCount,
            instructors: instructorCount,
            courses: courseCount,
            pendingApplications: pendingAppsCount,
            totalUsers: studentCount + instructorCount + 1 // +1 for admin
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
