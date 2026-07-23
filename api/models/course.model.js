import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        instructor: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced'],
            default: 'Beginner',
        },
        duration: {
            type: String,
            default: 'N/A',
        },
        lessons: {
            type: Number,
            default: 0,
        },
        rating: {
            type: Number,
            default: 0,
        },
        reviews: {
            type: Number,
            default: 0,
        },
        students: {
            type: Number,
            default: 0,
        },
        price: {
            type: Number,
            required: true,
            default: 0,
        },
        currency: {
            type: String,
            enum: ['INR', 'USD'],
            default: 'INR',
        },
        image: {
            type: String,
            required: true,
        },
        content: [
            {
                title: String,
                videoUrl: String,
                duration: String,
            }
        ],
        isPublished: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const Course = mongoose.model("Course", courseSchema);
export default Course;
