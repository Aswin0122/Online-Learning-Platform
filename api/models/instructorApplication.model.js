import mongoose from "mongoose";

const instructorApplicationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        username: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        bio: {
            type: String,
            required: true,
        },
        expertise: {
            type: String,
            required: true,
        },
        qualifications: {
            type: String,
            required: true,
        },
        experience: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected'],
            default: 'Pending',
        },
        rejectionReason: {
            type: String,
        },
    },
    { timestamps: true }
);

const InstructorApplication = mongoose.model("InstructorApplication", instructorApplicationSchema);
export default InstructorApplication;
