import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        completedLessons: {
            type: [Number], // Array of lesson indices
            default: [],
        },
        status: {
            type: String,
            enum: ['enrolled', 'completed'],
            default: 'enrolled',
        },
        isIssued: {
            type: Boolean,
            default: false,
        },
        certificateUrl: {
            type: String,
        },
        completedAt: {
            type: Date,
        }
    },
    { timestamps: true }
);

// Ensure a user can only have one enrollment per course
enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
export default Enrollment;
