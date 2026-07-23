import CourseRequest from '../models/courseRequest.model.js';

// Submit a course request
export const createCourseRequest = async (req, res) => {
    try {
        const { userId, userName, userEmail, courseTitle, category, description, level } = req.body;
        
        if (!courseTitle || !category || !description) {
            return res.status(400).json({ message: 'Course title, category, and description are required' });
        }

        const courseRequest = await CourseRequest.create({
            userId,
            userName: userName || 'Anonymous',
            userEmail: userEmail || '',
            courseTitle,
            category,
            description,
            level: level || 'Any',
        });

        res.status(201).json({ message: 'Course request submitted successfully', courseRequest });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all course requests (admin only)
export const getAllCourseRequests = async (req, res) => {
    try {
        const requests = await CourseRequest.find().sort({ createdAt: -1 });
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get pending course requests
export const getPendingCourseRequests = async (req, res) => {
    try {
        const requests = await CourseRequest.find({ status: 'pending' }).sort({ createdAt: -1 });
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update request status (admin)
export const updateCourseRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const request = await CourseRequest.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }
        
        res.status(200).json({ message: 'Status updated', request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete course request
export const deleteCourseRequest = async (req, res) => {
    try {
        const request = await CourseRequest.findByIdAndDelete(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }
        res.status(200).json({ message: 'Request deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
