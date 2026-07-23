import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true, 
            unique: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        avatar: {
            type: String,
            default: "https://cdn.pixabay.com/photo/2023/02/18/11/00/icon-7797704_640.png",
        },
        role: {
            type: String,
            enum: ['student', 'instructor', 'admin'],
            default: 'student',
        },
        // Additional fields for instructors
        bio: {
            type: String,
        },
        expertise: {
            type: String,
        },
        // For students
        enrolledCourses: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
        }],
        // Wishlist for courses
        wishlist: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
        }],
        // For admin/instructor verification
        isVerified: {
            type: Boolean,
            default: false,
        },
        settings: {
            type: Object,
            default: {
                notifications: { email: true, push: false, sms: false, marketing: true },
                appearance: { theme: 'light', primaryColor: 'teal', density: 'comfortable' },
                language: { lang: 'en', timezone: 'UTC+5:30', dateFormat: 'DD/MM/YYYY' },
                email: { host: 'smtp.learnify.com', port: '587', user: 'admin@learnify.com', password: '', encryption: 'TLS' },
                system: { siteName: 'Learnify Platform', maintenance: false, allowRegistration: true }
            }
        },
    },
    {timestamps: true}
);

const User = mongoose.model("User", userSchema);
export default User;
