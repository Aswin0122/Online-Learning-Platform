import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import courseRouter from './routes/course.route.js';
import contactRouter from './routes/contact.route.js';
import instructorApplicationRouter from './routes/instructorApplication.route.js';
import blogRouter from './routes/blog.route.js';
import courseRequestRouter from './routes/courseRequest.route.js';
import paymentRouter from './routes/payment.route.js';
import certificateRouter from './routes/certificate.route.js';
import configRouter from './routes/config.route.js';
import settingsRouter from './routes/settings.route.js';
import adminRouter from './routes/admin.route.js';

dotenv.config();

mongoose.connect(process.env.MONGO).then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.log("Error connecting to MongoDB:", err);
});

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/courses', courseRouter);
app.use('/api/contact', contactRouter);
app.use('/api/instructor-application', instructorApplicationRouter);
app.use('/api/blogs', blogRouter);
app.use('/api/course-request', courseRequestRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/certificate', certificateRouter);
app.use('/api/config', configRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/admin', adminRouter);

const server = app.listen(3000, () => {
    console.log("Server is running on port 3000!!!");
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error('Port 3000 is already in use. Please kill the process using this port.');
    } else {
        console.error('Server error:', err);
    }
});

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
    });
});
