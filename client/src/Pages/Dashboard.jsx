import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const path = location.pathname.split('/').pop();
    if (path === 'dashboard' || path === 'overview') setActiveTab('overview');
    else if (path === 'courses') setActiveTab('courses');
    else if (path === 'certificates') setActiveTab('certificates');
    else if (path === 'settings') setActiveTab('settings');
  }, [location.pathname]);
  const [enrolledCoursesData, setEnrolledCoursesData] = useState([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        fetchEnrolledCourses(parsedUser._id);
      } else {
        navigate('/signin');
      }
    } catch (e) {
      console.error('Error parsing user from localStorage:', e);
      localStorage.removeItem('user');
      navigate('/signin');
    }
  }, [navigate]);

  const fetchEnrolledCourses = async (userId) => {
    try {
      setLoadingEnrollments(true);
      const res = await fetch(`/api/user/get-details/${userId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        // Transform enrollments to match the expected course shape
        const courses = data.enrollments.map(en => ({
          ...en.courseId,
          enrollmentId: en._id,
          progress: en.progress || 0,
          status: en.status,
          nextLesson: 'Next Lesson' // Fallback or handle based on content
        }));
        setEnrolledCoursesData(courses);
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/');
  };

  const completedCourses = enrolledCoursesData.filter(c => c.status === 'completed');
  
  const notifications = [
    { id: 1, message: 'Welcome to Learnify!', time: 'Just now' },
  ];

  const tabs = [
    { id: 'overview', label: t('overview') },
    { id: 'courses', label: t('my_courses') || t('courses') },
    { id: 'certificates', label: t('certificates') },
    { id: 'settings', label: t('settings') },
  ];

  if (!user) return <div className="p-8 text-center">{t('loading')}</div>;

  return (
    <div className="min-h-full">

      {/* Tabs */}
      <section className="bg-card-bg shadow-sm border-b border-border-main mb-6 rounded-xl">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex overflow-x-auto gap-4 py-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-teal-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* User Profile Overview */}
              <div className="bg-card-bg rounded-2xl border border-border-main shadow-sm overflow-hidden">
                <div className="h-32 bg-linear-to-r from-teal-500 to-purple-600"></div>
                <div className="px-8 pb-8">
                  <div className="relative -mt-16 mb-6">
                    <img 
                      src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + user?.username} 
                      alt={user?.username} 
                      className="w-32 h-32 rounded-2xl border-4 border-white shadow-lg bg-white object-cover"
                    />
                    <div className="absolute bottom-2 left-24 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <h1 className="text-3xl font-bold text-text-main mb-1">{user?.username}</h1>
                      <p className="text-text-main/60 flex items-center gap-2 mb-4">
                        <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                        {t('student')}
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-text-main/70">
                          <span className="text-xl">📧</span>
                          <span>{user?.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-text-main/70">
                          <span className="text-xl">📅</span>
                          <span>{t('member_since')}: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Jan 2026'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col justify-end items-md-end gap-3">
                      <button 
                        onClick={() => setActiveTab('settings')}
                        className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-xl transition-all font-bold shadow-lg shadow-teal-500/20"
                      >
                        {t('edit_profile') || 'Edit Profile'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Continue Learning */}
              <div className="bg-card-bg rounded-2xl border border-border-main shadow-sm p-8">
                <h2 className="text-xl font-bold text-text-main mb-6">{t('continue_learning')}</h2>
                {loadingEnrollments ? (
                  <p className="text-text-main/60 animate-pulse">{t('loading')}...</p>
                ) : enrolledCoursesData.length > 0 ? (
                  <div className="space-y-4">
                    {enrolledCoursesData.filter(c => c.status !== 'completed').map((course) => (
                      <div key={course._id} className="flex flex-col md:flex-row gap-6 p-4 bg-bg-main rounded-2xl border border-border-main hover:border-teal-500/50 transition-all group">
                        <img 
                          src={course.image} 
                          alt={course.title} 
                          className="w-full md:w-48 h-32 rounded-xl object-cover"
                        />
                        <div className="flex-1 flex flex-col justify-center">
                          <h3 className="font-bold text-lg text-text-main group-hover:text-teal-500 transition-colors">{course.title}</h3>
                          <div className="mt-4">
                            <div className="flex justify-between text-sm text-text-main/60 mb-2">
                              <span>{t('progress')}: {course.progress}%</span>
                            </div>
                            <div className="w-full bg-border-main rounded-full h-2 overflow-hidden">
                              <div 
                                className="bg-linear-to-r from-teal-500 to-purple-600 h-2 rounded-full transition-all duration-1000" 
                                style={{ width: `${course.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => navigate(`/course/${course._id}/play`)}
                          className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-xl self-center font-bold shadow-lg shadow-teal-500/20 active:scale-95 transition-transform"
                        >
                          {t('continue_learning').split(' ')[0]}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <p className="text-text-main/60 text-lg mb-6">{t('no_courses_yet') || 'You haven\'t enrolled in any courses yet.'}</p>
                    <button 
                      onClick={() => navigate('/courses')}
                      className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-xl font-bold transition-all"
                    >
                      {t('explore_courses')}
                    </button>
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-4">{t('notifications') || 'Notifications'}</h2>
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-teal-500">🔔</span>
                      <div className="flex-1">
                        <p className="text-gray-700">{notif.message}</p>
                        <p className="text-sm text-gray-500">{notif.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-text-main">{t('my_courses') || t('courses')}</h2>
              {loadingEnrollments ? (
                <p className="text-text-main/60 animate-pulse">{t('loading')}...</p>
              ) : enrolledCoursesData.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {enrolledCoursesData.map((course) => (
                    <div key={course._id} className="bg-card-bg rounded-2xl border border-border-main shadow-sm overflow-hidden group hover:shadow-md transition-all">
                      <img 
                        src={course.image} 
                        alt={course.title} 
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="p-6">
                        <h3 className="font-bold text-xl text-text-main mb-4">{course.title}</h3>
                        <div className="space-y-4">
                          <div className="w-full bg-border-main rounded-full h-2 overflow-hidden">
                            <div 
                              className="bg-linear-to-r from-teal-500 to-purple-600 h-2 rounded-full transition-all duration-1000" 
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-text-main/60 font-medium">{course.progress}% {t('complete')}</span>
                            {course.status === 'completed' && (
                              <span className="text-green-500 font-bold flex items-center gap-1">
                                <span>✓</span> {t('certificate_earned')}
                              </span>
                            )}
                          </div>
                        </div>
                        <button 
                          onClick={() => navigate(course.status === 'completed' ? `/courses/${course._id}` : `/course/${course._id}/play`)}
                          className="w-full mt-6 bg-secondary hover:bg-secondary/80 text-text-main font-bold py-3 rounded-xl transition-all"
                        >
                          {course.status === 'completed' ? t('view_details') : t('continue_learning').split(' ')[0]}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-card-bg rounded-2xl border border-border-main border-dashed">
                  <div className="text-6xl mb-4">📢</div>
                  <p className="text-text-main/50 text-xl">{t('no_courses_found') || 'No courses found.'}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-text-main">{t('my_certificates')}</h2>
              {loadingEnrollments ? (
                <p className="text-text-main/60 animate-pulse">{t('loading')}...</p>
              ) : completedCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {completedCourses.map((course) => (
                    <div key={course._id} className="bg-card-bg rounded-2xl border-2 border-teal-500/30 p-8 shadow-sm hover:shadow-teal-500/10 transition-all">
                      <div className="text-center">
                        <div className="text-6xl mb-6">🏆</div>
                        <h3 className="font-bold text-2xl text-text-main mb-2">{course.title}</h3>
                        <p className="text-text-main/60 mb-8">{t('completed_on')} {course.completedAt ? new Date(course.completedAt).toLocaleDateString() : 'Recent'}</p>
                        <Link 
                          to={`/student/certificates/${course._id}`}
                          className="inline-block bg-teal-500 hover:bg-teal-600 text-white px-10 py-3 rounded-xl transition-all font-bold shadow-lg shadow-teal-500/20 active:scale-95"
                        >
                          {t('view_download_certificate')}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-card-bg rounded-2xl border border-border-main border-dashed">
                  <div className="text-6xl mb-4">🎓</div>
                  <p className="text-text-main/50 text-xl">{t('no_certificates_yet') || 'No certificates earned yet.'}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-800">{t('account_settings')}</h2>
              <div className="bg-white rounded-lg shadow p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('username') || 'Username'}</label>
                  <input 
                    type="text" 
                    defaultValue={user?.username || ''}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('email')} *</label>
                  <input 
                    type="email" 
                    defaultValue={user?.email || ''}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <button className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg">
                  {t('save_changes')}
                </button>
              </div>
              <button 
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg"
              >
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
