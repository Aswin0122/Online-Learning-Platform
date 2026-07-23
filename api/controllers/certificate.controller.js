import Enrollment from '../models/enrollment.model.js';
import Course from '../models/course.model.js';
import User from '../models/user.model.js';
import { errorHandler } from '../utils/error.js';

export const getCertificateData = async (req, res, next) => {
    try {
        const { userId, courseId } = req.query;

        if (!userId || !courseId) {
            return next(errorHandler(400, 'User ID and Course ID are required'));
        }

        const enrollment = await Enrollment.findOne({ userId, courseId });
        if (!enrollment || enrollment.status !== 'completed') {
            return next(errorHandler(404, 'Certificate data not available. Course may not be completed yet.'));
        }

        const user = await User.findById(userId).select('username');
        const course = await Course.findById(courseId).select('title instructor');

        if (!user || !course) {
            return next(errorHandler(404, 'User or Course not found'));
        }

        res.status(200).json({
            studentName: user.username,
            courseTitle: course.title,
            instructorName: course.instructor,
            completedAt: enrollment.completedAt,
            certificateId: enrollment._id,
            isIssued: enrollment.isIssued
        });
    } catch (error) {
        next(error);
    }
};

export const getAllCertificates = async (req, res, next) => {
    try {
        const enrollments = await Enrollment.find({ status: 'completed' })
            .populate('userId', 'username email')
            .populate('courseId', 'title instructor')
            .sort({ completedAt: -1 });

        const certificates = enrollments.map(en => ({
            enrollmentId: en._id,
            studentName: en.userId.username,
            studentEmail: en.userId.email,
            courseTitle: en.courseId.title,
            instructorName: en.courseId.instructor,
            completedAt: en.completedAt,
            courseId: en.courseId._id,
            userId: en.userId._id,
            isIssued: en.isIssued
        }));

        res.status(200).json(certificates);
    } catch (error) {
        next(error);
    }
};

export const issueCertificate = async (req, res, next) => {
    try {
        const { enrollmentId } = req.params;
        const enrollment = await Enrollment.findByIdAndUpdate(
            enrollmentId,
            { isIssued: true },
            { new: true }
        );

        if (!enrollment) {
            return next(errorHandler(404, 'Enrollment not found'));
        }

        res.status(200).json({ message: 'Certificate issued successfully', enrollment });
    } catch (error) {
        next(error);
    }
};
