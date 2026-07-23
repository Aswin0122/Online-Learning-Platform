import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function CourseDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${id}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data);
        } else {
          setCourse(null);
        }
      } catch (error) {
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }

    try {
      const res = await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: course._id,
          userId: user._id,
        }),
      });

      if (res.ok) {
        alert('Successfully enrolled in the course!');
        navigate('/dashboard');
      } else {
        const data = await res.json();
        alert(data.message || 'Error enrolling in course');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-4 text-xl font-semibold text-gray-700">{t('loading')}</span>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">{t('course_not_found')}</h2>
        <Link to="/courses" className="text-teal-500 hover:underline font-semibold">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Course Hero Header */}
      <section className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <nav className="flex mb-6 text-sm text-gray-400 gap-2">
                <Link to="/courses" className="hover:text-teal-400">{t('courses')}</Link>
                <span>/</span>
                <span className="text-teal-400">{t(course.category.toLowerCase().replace(' ', '_')) || course.category}</span>
              </nav>
              <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                {course.title}
              </h1>
              <p className="text-xl text-gray-300 mb-6 font-light">
                {course.description}
              </p>
              <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 text-lg">★</span>
                  <span>{course.rating || 4.5} ({course.reviews || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                   <span>{t('instructor')}:</span>
                   <span className="text-white font-bold">{course.instructor}</span>
                </div>
                <div className="bg-teal-500/20 text-teal-400 px-3 py-1 rounded-full border border-teal-500/30">
                  {t((course.level || 'Beginner').toLowerCase())}
                </div>
              </div>
            </div>
            <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-teal-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
               <img 
                src={course.image} 
                alt={course.title} 
                className="relative w-full rounded-2xl shadow-2xl object-cover h-[300px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Course Content Grid */}
      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">{t('course_overview')}</h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {course.description}
              </p>
              
              <h3 className="text-xl font-bold text-slate-800 mb-4">{t('what_youll_learn')}</h3>
              <ul className="grid md:grid-cols-2 gap-3 mb-8">
                {['Master core concepts', 'Build real projects', 'Industry best practices', 'Modern workflow'].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-600">
                    <span className="text-teal-500 font-bold">✓</span> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800">{t('course_content')}</h2>
                <span className="text-gray-500 font-medium">{course.lessons || 12} {t('lessons')}</span>
              </div>
              <div className="space-y-3">
                {course.content && course.content.length > 0 ? course.content.map((lesson, index) => (
                  <div 
                    key={index} 
                    onClick={() => navigate(`/course/${course._id}/play`)}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-teal-500 group-hover:text-white transition-colors flex items-center justify-center text-slate-600 font-bold">
                        {index + 1}
                      </div>
                      <span className="font-semibold text-slate-700">{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 text-sm">▶ Play</span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500 border border-dashed border-gray-200 rounded-xl">
                    No curriculum details added yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Action Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sticky top-24">
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-slate-900">{course.price === 0 ? t('free') : `₹${course.price || 0}`}</span>
                {course.price > 0 && <span className="text-lg text-gray-400 line-through ml-3">₹{Math.round(course.price * 1.5)}</span>}
              </div>
              
              <button 
                onClick={handleEnroll}
                className="w-full bg-linear-to-r from-teal-500 to-purple-600 hover:scale-105 transition-all duration-300 text-white font-bold py-4 rounded-xl text-lg mb-4 shadow-lg shadow-teal-500/30"
              >
                {t('enroll_now')}
              </button>
              <button 
                onClick={() => navigate(`/course/${course._id}/play`)}
                className="w-full bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200 font-bold py-4 rounded-xl text-lg transition-all duration-300 mb-4"
              >
                Preview Lessons
              </button>
              <button 
                className="w-full bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 font-bold py-4 rounded-xl text-lg transition-all duration-300"
              >
                {t('buy_now')}
              </button>
              
              <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{t('level')}</span>
                  <span className="font-bold text-slate-800">{t((course.level || 'Beginner').toLowerCase())}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{t('duration')}</span>
                  <span className="font-bold text-slate-800">{course.duration || '8 weeks'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{t('lessons')}</span>
                  <span className="font-bold text-slate-800">{course.lessons || 12}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Access</span>
                  <span className="font-bold text-slate-800">Lifetime</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
