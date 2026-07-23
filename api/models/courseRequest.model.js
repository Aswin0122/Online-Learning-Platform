import mongoose from "mongoose";

const courseRequestSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        userName: {
            type: String,
            required: true,
        },
        userEmail: {
            type: String,
            required: true,
        },
        courseTitle: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced', 'Any'],
            default: 'Any',
        },
        status: {
            type: String,
            enum: ['pending', 'reviewed', 'implemented', 'rejected'],
            default: 'pending',
        },
    },
    {timestamps: true}
);

const CourseRequest = mongoose.model("CourseRequest", courseRequestSchema);
export default CourseRequest;
