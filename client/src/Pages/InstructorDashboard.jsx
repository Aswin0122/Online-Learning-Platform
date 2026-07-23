import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function InstructorDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({ title: '', description: '', category: '', level: 'Beginner', duration: '', lessons: '', price: '', image: '' });

  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.split('/').pop();
    if (path === 'dashboard' || path === 'overview') setActiveTab('overview');
    else if (path === 'courses') setActiveTab('courses');
    else if (path === 'earnings') setActiveTab('earnings');
    else if (path === 'settings') setActiveTab('settings');
  }, [location.pathname]);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== 'instructor') {
          navigate('/signin');
        } else {
          setUser(parsedUser);
          fetchCourses(parsedUser.username);
        }
      } else {
        navigate('/signin');
      }
    } catch (e) {
      console.error('Error parsing user from localStorage:', e);
      localStorage.removeItem('user');
      navigate('/signin');
    }
  }, [navigate]);

  const fetchCourses = async (username) => {
    if (!username) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/courses/instructor/${username}`);
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();

    if (!user || !user.username) {
      alert('Error: User information not found. Please sign in again.');
      navigate('/signin');
      return;
    }

    try {
      const token = localStorage.getItem('token');

      const lessonsValue = courseForm.lessons ? parseInt(courseForm.lessons) : 0;
      const priceValue = courseForm.price ? parseFloat(courseForm.price) : 0;

      if (isNaN(lessonsValue) || isNaN(priceValue)) {
        alert('Please enter valid numbers for lessons and price');
        return;
      }

      const courseData = {
        ...courseForm,
        instructor: user.username,
        lessons: lessonsValue,
        price: priceValue,
        currency: 'INR'
      };

      let res;
      if (editingCourse) {
        res = await fetch(`/api/courses/${editingCourse._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(courseData),
        });
      } else {
        res = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(courseData),
        });
      }

      if (res.ok) {
        alert(editingCourse ? 'Course updated successfully!' : 'Course added successfully!');
        setShowAddCourse(false);
        setEditingCourse(null);
        setCourseForm({ title: '', description: '', category: '', level: 'Beginner', duration: '', lessons: '', price: '', image: '' });
        fetchCourses();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to save course');
      }
    } catch (error) {
      alert('Error saving course: ' + error.message);
    }
  };

  const handleEditCourse = (course) => {
    navigate(`/teacher/edit-course/${course._id}`);
  };

  const stats = [
    { label: t('total_students'), value: courses.reduce((sum, c) => sum + (c.students || 0), 0) },
    { label: t('my_courses') || t('courses'), value: courses.length },
    { label: t('avg_rating'), value: '4.8' },
    { label: t('total_earnings'), value: '₹0' },
  ];

  if (!user || loading) return <div className="p-8">{t('loading')}</div>;

  return (
    <div className="min-h-full">
      {/* Tabs */}
      <div className="bg-card-bg shadow-sm border border-border-main mb-6 rounded-2xl p-2 md:p-4">
        <div className="flex gap-2 py-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'courses', label: 'My Courses' },
            { id: 'earnings', label: 'Earnings' },
            { id: 'settings', label: 'Settings' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigate(`/teacher/${tab.id === 'overview' ? 'dashboard' : tab.id}`)}
              className={`px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-2 ${activeTab === tab.id 
                ? 'bg-linear-to-r from-teal-500 to-purple-600 text-white shadow-lg shadow-teal-500/20' 
                : 'text-text-main/60 hover:bg-bg-main hover:text-text-main'}`}
            >
              {t(tab.id) || tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-card-bg p-6 rounded-xl shadow-sm border border-border-main">
                  <p className="text-3xl font-bold text-primary">{stat.value}</p>
                  <p className="text-text-main/60">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-card-bg p-6 rounded-xl shadow-sm border border-border-main">
              <h2 className="text-2xl font-bold mb-6">{t('my_courses') || t('courses')}</h2>
              <div className="space-y-4">
                {courses.slice(0, 3).map((course) => (
                  <div key={course._id} className="flex justify-between items-center p-4 bg-bg-main rounded-lg border border-border-main">
                    <div>
                      <h3 className="font-semibold text-lg text-text-main">{course.title}</h3>
                      <div className="flex gap-4 text-sm text-text-main/60 mt-1">
                        <span>👥 {course.students || 0} {t('students') || 'students'}</span>
                        <span>⭐ {course.rating || 'N/A'}</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm ${course.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {course.isPublished ? t('published') : t('draft')}
                    </span>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-gray-500 text-center py-4">{t('no_courses_yet')}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{t('my_courses') || t('courses')}</h2>
              <button
                onClick={() => setShowAddCourse(!showAddCourse)}
                className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg"
              >
                {showAddCourse ? t('cancel') : t('add_course')}
              </button>
            </div>

            {showAddCourse && (
              <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h3 className="text-xl font-bold mb-4">{editingCourse ? t('update_course') : t('create_course')}</h3>
                <form onSubmit={handleAddCourse} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input type="text" placeholder={t('course_title')} value={courseForm.title} onChange={e => setCourseForm({ ...courseForm, title: e.target.value })} className="border p-2 rounded" required />
                    <input type="text" placeholder={t('category')} value={courseForm.category} onChange={e => setCourseForm({ ...courseForm, category: e.target.value })} className="border p-2 rounded" required />
                    <select value={courseForm.level} onChange={e => setCourseForm({ ...courseForm, level: e.target.value })} className="border p-2 rounded">
                      <option value="Beginner">{t('beginner')}</option>
                      <option value="Intermediate">{t('intermediate')}</option>
                      <option value="Advanced">{t('advanced')}</option>
                    </select>
                    <input type="text" placeholder={t('duration')} value={courseForm.duration} onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })} className="border p-2 rounded" required />
                    <input type="number" placeholder={t('lessons')} value={courseForm.lessons} onChange={e => setCourseForm({ ...courseForm, lessons: e.target.value })} className="border p-2 rounded" required />
                    <input type="number" placeholder={t('price')} value={courseForm.price} onChange={e => setCourseForm({ ...courseForm, price: e.target.value })} className="border p-2 rounded" required />
                  </div>
                  <textarea placeholder={t('description')} value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} className="border p-2 rounded w-full" rows={3} required />
                  <input type="text" placeholder="Image URL" value={courseForm.image} onChange={e => setCourseForm({ ...courseForm, image: e.target.value })} className="border p-2 rounded w-full" required />
                  <button type="submit" className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg">{editingCourse ? t('update_course') : t('create_course')}</button>
                </form>
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course._id} className="bg-white rounded-lg shadow overflow-hidden">
                  <img src={course.image || 'https://via.placeholder.com/300x200'} alt={course.title} className="w-full h-40 object-cover" />
                  <div className="p-4">
                    <h3 className="font-semibold text-lg">{course.title}</h3>
                    <p className="text-gray-600 text-sm">{t(course.category.toLowerCase().replace(' ', '_')) || course.category}</p>
                    <div className="flex justify-between mt-2 text-sm">
                      <span className="font-bold text-teal-600">{course.price === 0 || course.price === 0.00 ? t('free') : `₹${course.price}`}</span>
                      <span>{course.students || 0} {t('students') || 'students'}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                      >
                        {t('edit')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {courses.length === 0 && (
                <div className="col-span-3 text-center py-8 text-gray-500">{t('no_courses_yet_add_first')}</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-6">{t('earnings')}</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-600">{t('this_month') || 'This Month'}</p>
                <p className="text-2xl font-bold">₹0</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-600">{t('last_month') || 'Last Month'}</p>
                <p className="text-2xl font-bold">₹0</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-600">{t('total_earnings')}</p>
                <p className="text-2xl font-bold">₹0</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-6">{t('instructor_settings')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('bio') || 'Bio'}</label>
                <textarea
                  className="w-full px-4 py-2 border rounded-lg"
                  rows={4}
                  placeholder="Tell students about yourself..."
                  defaultValue={user.bio || ''}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('expertise') || 'Expertise'}</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="e.g., Web Development, Python, Data Science"
                  defaultValue={user.expertise || ''}
                />
              </div>
              <button className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg">
                {t('save_changes')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
