import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

// Public Pages
import Home from './Pages/Home'
import About from './Pages/About'
import Courses from './Pages/Courses'
import CourseDetails from './Pages/CourseDetails'
import Teachers from './Pages/Teachers'
import Blog from './Pages/Blog'
import Contact from './Pages/Contact'
import Students from './Pages/Students'
import FAQ from './Pages/FAQ'
import Support from './Pages/Support'

// Auth Pages
import Signin from './Pages/Signin'
import Signup from './Pages/Signup'
import ForgotPassword from './Pages/ForgotPassword'

// Dashboard & Layouts
import Header from './Components/Header'
import PrivateRoute from './Components/PrivateRoute'
import DashboardLayout from './Components/DashboardLayout'
import Dashboard from './Pages/Dashboard'
import InstructorDashboard from './Pages/InstructorDashboard'
import AdminOverview from './Pages/Admin/AdminOverview'
import ManageUsers from './Pages/Admin/ManageUsers'
import ManageCourses from './Pages/Admin/ManageCourses'
import ManageApplications from './Pages/Admin/ManageApplications'
import CertificateView from './Pages/CertificateView'
import ManageMessages from './Pages/Admin/ManageMessages'
import AdminReports from './Pages/Admin/AdminReports'
import AdminSettings from './Pages/Admin/AdminSettings'
import ManageCertificates from './Pages/Admin/ManageCertificates'

// Additional Forms
import BecomeInstructor from './Pages/BecomeInstructor'
import CreateBlog from './Pages/CreateBlog'
import AddCourse from './Pages/AddCourse'
import CoursePlayer from './Pages/CoursePlayer'

import { LanguageProvider } from './context/LanguageContext';
import Maintenance from './Pages/Maintenance';

function App() {
  const [systemSettings, setSystemSettings] = useState({ maintenance: false, allowRegistration: true });
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    const fetchSystemSettings = async () => {
      try {
        const res = await fetch('/api/settings/system');
        if (res.ok) {
          const data = await res.json();
          setSystemSettings(data);
        }
      } catch (error) {
        console.error('Error fetching system settings:', error);
      } finally {
        setLoadingSettings(false);
      }
    };
    fetchSystemSettings();
  }, []);

  // Dashboard Menus Based on Role
  const studentMenu = [
    { label: 'Overview', path: '/student/dashboard', icon: '📊' },
    { label: 'My Courses', path: '/student/courses', icon: '📚' },
    { label: 'Certificates', path: '/student/certificates', icon: '🎓' },
    { label: 'Settings', path: '/student/settings', icon: '⚙️' },
  ];

  const teacherMenu = [
    { label: 'Overview', path: '/teacher/dashboard', icon: '📊' },
    { label: 'Manage Courses', path: '/teacher/courses', icon: '📚' },
    { label: 'Add Course', path: '/teacher/add-course', icon: '➕' },
    { label: 'Earnings', path: '/teacher/earnings', icon: '💰' },
    { label: 'Settings', path: '/teacher/settings', icon: '⚙️' },
  ];

  const adminMenu = [
    { label: 'Platform Overview', path: '/admin/dashboard', icon: '🌍' },
    { label: 'Manage Users', path: '/admin/users', icon: '👥' },
    { label: 'Manage Courses', path: '/admin/courses', icon: '📚' },
    { label: 'Certificates', path: '/admin/certificates', icon: '🎓' },
    { label: 'Contact Messages', path: '/admin/messages', icon: '📧' },
    { label: 'Instructor Applications', path: '/admin/applications', icon: '📝' },
    { label: 'Reports', path: '/admin/reports', icon: '📈' },
    { label: 'Settings', path: '/admin/settings', icon: '⚙️' },
  ];

  const currentUser = useSelector(state => state.user.currentUser);

  useEffect(() => {
    let user = null;
    try {
      const storedUser = localStorage.getItem('user');
      user = currentUser || (storedUser ? JSON.parse(storedUser) : null);
    } catch (e) {
      console.error('Error parsing user from localStorage:', e);
    }
    
    if (!user || !user.settings || !user.settings.appearance) return;

    const { theme, primaryColor } = user.settings.appearance;
    
    // Applying to documentElement (html tag)
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (primaryColor) {
      root.style.setProperty('--primary', primaryColor);
      root.style.setProperty('--color-primary', primaryColor);
      root.style.setProperty('--color-teal-500', primaryColor);
      root.style.setProperty('--primary-hover', primaryColor + 'cc'); 
    }
  }, [currentUser?.settings?.appearance?.theme, currentUser?.settings?.appearance?.primaryColor]);

  if (loadingSettings) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-teal-500 font-bold tracking-widest uppercase animate-pulse">Learnify initializing...</div>;

  // Show maintenance page if active and user is NOT an admin
  if (systemSettings.maintenance && currentUser?.role !== 'admin') {
    return <Maintenance />;
  }

  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>

        {/* PUBLIC ROUTES WITH HEADER ENFORCED VIA FRAGMENT */}
        <Route path='/' element={<><Header /><Home /></>} />
        <Route path='/about' element={<><Header /><About /></>} />
        <Route path='/courses' element={<><Header /><Courses /></>} />
        <Route path='/courses/:id' element={<><Header /><CourseDetails /></>} />
        <Route path='/course/:courseId/play' element={<CoursePlayer />} />
        <Route path='/teachers' element={<><Header /><Teachers /></>} />
        <Route path='/blog' element={<><Header /><Blog /></>} />
        <Route path='/contact' element={<><Header /><Contact /></>} />
        <Route path='/students' element={<><Header /><Students /></>} />
        <Route path='/faq' element={<><Header /><FAQ /></>} />
        <Route path='/support' element={<><Header /><Support /></>} />

        {/* AUTH ROUTES */}
        <Route path='/signin' element={<><Header /><Signin /></>} />
        <Route path='/signup' element={<><Header /><Signup /></>} />
        <Route path='/forgot' element={<><Header /><ForgotPassword /></>} />
        <Route path='/become-instructor' element={<><Header /><BecomeInstructor /></>} />

        {/* --- ROLE BASED DASHBOARDS WITH SIDEBAR LAYOUT --- */}

        {/* STUDENT LAYOUT */}
        <Route path="/student" element={
          <PrivateRoute>
            <DashboardLayout role="student" menuItems={studentMenu} />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="courses" element={<Dashboard />} />
          <Route path="certificates" element={<Dashboard />} />
          <Route path="settings" element={<Dashboard />} />
          <Route path="certificates/:courseId" element={<CertificateView />} />
          <Route path="create-blog" element={<CreateBlog />} />
        </Route>

        {/* TEACHER (INSTRUCTOR) LAYOUT */}
        <Route path="/teacher" element={
          <PrivateRoute>
            <DashboardLayout role="instructor" menuItems={teacherMenu} />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<InstructorDashboard />} />
          <Route path="courses" element={<InstructorDashboard />} />
          <Route path="add-course" element={<AddCourse />} />
          <Route path="edit-course/:id" element={<AddCourse />} />
          <Route path="earnings" element={<InstructorDashboard />} />
          <Route path="settings" element={<InstructorDashboard />} />
        </Route>

        {/* ADMIN LAYOUT */}
        <Route path="/admin" element={
          <PrivateRoute>
            <DashboardLayout role="admin" menuItems={adminMenu} />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminOverview />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="courses" element={<ManageCourses />} />
          <Route path="add-course" element={<AddCourse />} />
          <Route path="edit-course/:id" element={<AddCourse />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="certificates" element={<ManageCertificates />} />
          <Route path="messages" element={<ManageMessages />} />
          <Route path="applications" element={<ManageApplications />} />
        </Route>

        {/* Fallback for old routes to redirect to new structure gracefully if necessary */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  </LanguageProvider>
  )
}

export default App
