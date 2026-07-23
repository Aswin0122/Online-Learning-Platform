import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';

export default function ManageCourses() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({ title: '', description: '', category: '', level: 'Beginner', duration: '', lessons: '', price: '', image: '' });
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user'));

      const courseData = {
        ...courseForm,
        lessons: parseInt(courseForm.lessons),
        price: parseFloat(courseForm.price),
        currency: 'INR',
        instructor: courseForm.instructor || userData.username,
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
      alert('Error saving course');
    }
  };

  const handleEditCourse = (course) => {
    navigate(`/admin/edit-course/${course._id}`);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        alert('Course deleted successfully!');
        fetchCourses();
      } else {
        alert('Failed to delete course');
      }
    } catch (error) {
      alert('Error deleting course');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">{t('loading_courses')}</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t('manage_courses')}</h2>
        <button
          onClick={() => navigate('/admin/add-course')}
          className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-teal-500/20 transition-all active:scale-95"
        >
          {t('add_course')}
        </button>
      </div>


      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <div key={course._id} className="bg-card-bg rounded-2xl shadow-sm border border-border-main overflow-hidden group hover:shadow-xl hover:border-teal-100 transition-all duration-300">
            <div className="relative h-48 overflow-hidden">
              <img src={course.image || 'https://via.placeholder.com/300x200'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-teal-600 shadow-sm uppercase tracking-wide">
                  {course.category}
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-bold text-text-main text-lg mb-2 line-clamp-1">{course.title}</h3>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">{course.description}</p>
              
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-teal-600 font-bold text-xl">
                    {course.price === 0 ? t('free') : `₹${course.price}`}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  👤 {course.students || 0} {t('students')}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleEditCourse(course)}
                  className="flex-1 bg-bg-main hover:bg-teal-50 text-slate-600 hover:text-teal-600 font-bold py-2 rounded-xl transition-all"
                >
                  {t('edit')}
                </button>
                <button
                  onClick={() => handleDeleteCourse(course._id)}
                  className="flex-1 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white font-bold py-2 rounded-xl transition-all"
                >
                  {t('delete')}
                </button>
              </div>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400 font-medium italic">
            {t('no_courses_found')}
          </div>
        )}
      </div>
    </div>
  );
}
