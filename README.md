# Online Learning Platform

A full-stack online learning platform built with the MERN stack (MongoDB, Express, React, Node.js) featuring course management, user authentication, instructor applications, and blog functionality.

## Features

- **User Authentication**: Sign up, login, and OAuth via Firebase
- **Course Management**: Browse, create, and manage courses (for instructors)
- **Instructor Dashboard**: Track courses, students, and analytics
- **Admin Dashboard**: Manage users, courses, and instructor applications
- **Blog System**: Create and read educational blog posts
- **Contact System**: User contact inquiries
- **Course Requests**: Students can request new courses

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React 19
- Vite
- Tailwind CSS 4
- React Router DOM
- Redux Toolkit
- Firebase Authentication
- Framer Motion for animations

## Project Structure

```
online_learning_platform/
├── api/                    # Backend server
│   ├── controllers/       # Route controllers
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   ├── index.js           # Server entry point
│   ├── migrate.js         # Database migration
│   └── .env               # Environment variables
├── client/                # Frontend React app
│   ├── src/
│   │   ├── Components/    # Reusable components
│   │   ├── Pages/         # Page components
│   │   ├── redux/         # Redux store and slices
│   │   ├── assets/        # Static assets
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # React entry point
│   ├── public/            # Public static files
│   └── package.json
├── .gitignore
├── package.json           # Root package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Aswin0122/project.git
cd project
```

2. Install root dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd api
npm install
```

4. Install frontend dependencies:
```bash
cd client
npm install
```

### Environment Setup

1. Create a `.env` file in the `api/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

2. Create a `.env` file in the `client/` directory:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### Running the Application

1. Start the backend server:
```bash
# From root directory
npm run dev
```

2. Start the frontend development server:
```bash
# From client directory
cd client
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `POST /api/auth/google` - Google OAuth

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID
- `DELETE /api/users/:id` - Delete user (admin)

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (instructor)
- `PUT /api/courses/:id` - Update course (instructor)
- `DELETE /api/courses/:id` - Delete course (instructor/admin)

### Blogs
- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get blog by ID
- `POST /api/blogs` - Create blog (admin)
- `PUT /api/blogs/:id` - Update blog (admin)
- `DELETE /api/blogs/:id` - Delete blog (admin)

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all messages (admin)
- `DELETE /api/contact/:id` - Delete message (admin)

### Course Requests
- `GET /api/course-requests` - Get all requests (admin)
- `POST /api/course-requests` - Submit course request
- `PUT /api/course-requests/:id` - Update request status (admin)
- `DELETE /api/course-requests/:id` - Delete request (admin)

### Instructor Applications
- `GET /api/instructor-applications` - Get all applications (admin)
- `POST /api/instructor-applications` - Submit application
- `PUT /api/instructor-applications/:id` - Update application status (admin)

## License

ISC
