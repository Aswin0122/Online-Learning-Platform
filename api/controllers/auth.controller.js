import User from '../models/user.model.js';
import Course from '../models/course.model.js';
import bcrypt from 'bcryptjs';
import { errorHandler } from '../utils/error.js';
import jwt from 'jsonwebtoken';


// Default admin credentials
const DEFAULT_ADMIN_EMAIL = 'admin@learnify.com';
const DEFAULT_ADMIN_PASSWORD = 'admin123';

// Student Signup
export const signup = async(req, res,next) => {
    const { username, email, password } = req.body;

    // Check if registration is allowed from primary admin settings
    const admin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
    if (admin && admin.settings?.system?.allowRegistration === false) {
        return next(errorHandler(403, 'Registration is currently disabled by the administrator.'));
    }

    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username.trim())) {
        return next(errorHandler(400, 'Username can only contain letters, numbers, and underscores.'));
    }

    try {
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return next(errorHandler(400, 'User already exists'));
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return next(errorHandler(400, 'Email already exists'));
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ 
            username, 
            email, 
            password: hashedPassword,
            role: 'student'  // Default role for students
        });
        
        await newUser.save()
        
        // Automatically create 2 free courses for the new student and enroll them
        const defaultCourses = [
            {
                title: 'Welcome Course 1 - Getting Started',
                description: 'Your complimentary starter course to begin your learning journey. This course covers the fundamentals and basics you need to know.',
                instructor: username,
                category: 'General',
                level: 'Beginner',
                price: 0,
                image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
                isPublished: true,
                students: 1
            },
            {
                title: 'Welcome Course 2 - Foundation Skills',
                description: 'Your second complimentary course to build on the basics. Expand your knowledge and develop essential skills.',
                instructor: username,
                category: 'General',
                level: 'Beginner',
                price: 0,
                image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800',
                isPublished: true,
                students: 1
            }
        ];
        
        const createdCourses = await Course.insertMany(defaultCourses);
        
        // Enroll the student in both courses
        const courseIds = createdCourses.map(course => course._id);
        newUser.enrolledCourses = courseIds;
        await newUser.save();
        
        res.status(201).json({ message: 'Student registered successfully', coursesCreated: 2, enrolled: true });
    }catch (error) {
        next(error); 
    }
};

// Admin creates instructor
export const createInstructor = async(req, res, next) => {
    const { username, email, password, bio, expertise } = req.body;
    
    // Enforce @learnify.com domain
    if (!email.endsWith('@learnify.com')) {
        return next(errorHandler(400, 'Instructor email must end with @learnify.com'));
    }

    try {
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return next(errorHandler(400, 'Username already exists'));
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return next(errorHandler(400, 'Email already exists'));
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newInstructor = new User({ 
            username, 
            email, 
            password: hashedPassword,
            role: 'instructor',
            bio,
            expertise,
            isVerified: true
        });
        
        await newInstructor.save()
        res.status(201).json({ message: 'Instructor created successfully' });
    }catch (error) {
        next(error); 
    }
};

// Admin creates student
export const createStudent = async(req, res, next) => {
    const { username, email, password } = req.body;
    
    try {
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return next(errorHandler(400, 'Username already exists'));
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return next(errorHandler(400, 'Email already exists'));
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newStudent = new User({ 
            username, 
            email, 
            password: hashedPassword,
            role: 'student',
            isVerified: true
        });
        
        await newStudent.save()
        res.status(201).json({ message: 'Student created successfully' });
    }catch (error) {
        next(error); 
    }
};

// Admin creates admin user
export const createAdmin = async(req, res, next) => {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new User({ 
        username, 
        email, 
        password: hashedPassword,
        role: 'admin',
        isVerified: true
    });
    try {
        await newAdmin.save()
        res.status(201).json({ message: 'Admin created successfully' });
    }catch (error) {
        next(error); 
    }
};

// Signin - returns user with role
export const signin = async (req, res,next) => {
    const { email, password } = req.body;
    try {
        // Check for default admin login
        if (email === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASSWORD) {
            // Check if default admin exists
            let adminUser = await User.findOne({ email: DEFAULT_ADMIN_EMAIL });
            
            if (!adminUser) {
                // Create default admin if doesn't exist
                const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
                adminUser = new User({
                    username: 'admin',
                    email: DEFAULT_ADMIN_EMAIL,
                    password: hashedPassword,
                    role: 'admin',
                    isVerified: true
                });
                await adminUser.save();
            }
            
            const token = jwt.sign({ id: adminUser._id, role: adminUser.role }, process.env.JWT_SECRET);
            const { password:pass, ...rest } = adminUser._doc;
            return res.cookie('access_token', token, { httpOnly: true})
                .status(200)
                .json({ ...rest, token });
        }
        
        const validUser = await User.findOne({ email });
        if (!validUser) return next(errorHandler(404, 'User not found'));
        
        // Check if user is verified (for instructors)
        if (validUser.role === 'instructor' && !validUser.isVerified) {
            return next(errorHandler(401, 'Your account is pending approval'));
        }
        
        const validPassword = await bcrypt.compare(password, validUser.password);
        if (!validPassword) return next(errorHandler(401, 'Wrong credentials!'));
        
        // Include role in JWT token
        const token = jwt.sign({ id: validUser._id, role: validUser.role }, process.env.JWT_SECRET)
        
        const { password:pass, ...rest } = validUser._doc;
        res.cookie('access_token', token, { httpOnly: true})
        .status(200)
        .json({ ...rest, token });
    } catch (error) {
        next(error);
    }
}

// Google OAuth
export const google = async (req, res,next) => {
    try {
        const user = await User.findOne({ email: req.body.email })
        if (user) {
            const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
            const { password, ...rest } = user._doc;
            res
            .cookie('access_token', token, { httpOnly: true })
            .status(200)
            .json({ ...rest, token });

        }else{
            const generatedPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            const hashedPassword = bcrypt.hashSync(generatedPassword, 10);
            const username = req.body.name.split(" ").join("").toLowerCase() + Math.random().toString(36).slice(-4);
            
            // Check if registration is allowed for new Google users
            const admin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
            if (admin && admin.settings?.system?.allowRegistration === false) {
                return next(errorHandler(403, 'New registrations are currently disabled.'));
            }

            const newUser = new User({
                username: username,
                email: req.body.email,
                password: hashedPassword,
                avatar: req.body.photo,
                role: 'student'
            });
            await newUser.save();
            
            // Automatically create 2 free courses for the new student and enroll them
            const defaultCourses = [
                {
                    title: 'Welcome Course 1 - Getting Started',
                    description: 'Your complimentary starter course to begin your learning journey. This course covers the fundamentals and basics you need to know.',
                    instructor: username,
                    category: 'General',
                    level: 'Beginner',
                    price: 0,
                    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
                    isPublished: true,
                    students: 1
                },
                {
                    title: 'Welcome Course 2 - Foundation Skills',
                    description: 'Your second complimentary course to build on the basics. Expand your knowledge and develop essential skills.',
                    instructor: username,
                    category: 'General',
                    level: 'Beginner',
                    price: 0,
                    image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800',
                    isPublished: true,
                    students: 1
                }
            ];
            
            const createdCourses = await Course.insertMany(defaultCourses);
            
            // Enroll the student in both courses
            const courseIds = createdCourses.map(course => course._id);
            newUser.enrolledCourses = courseIds;
            await newUser.save();
            
            const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET);
            const { password:pass, ...rest } = newUser._doc;
            res
            .cookie('access_token', token, { httpOnly: true })
            .status(200)
            .json({ ...rest, token, coursesCreated: 2, enrolled: true });    
        }
    } catch (error) {
        next(error);
    }
}

// Reset Password
export const resetPassword = async (req, res, next) => {
    const { email, newPassword } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return next(errorHandler(404, 'User not found!'));
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();
        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Change Password (for logged in users)
export const changePassword = async (req, res, next) => {
    const { userId, oldPassword, newPassword } = req.body;
    try {
        const user = await User.findById(userId);
        if (!user) {
            return next(errorHandler(404, 'User not found!'));
        }

        // Verify old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return next(errorHandler(401, 'Incorrect current password'));
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        next(error);
    }
};
