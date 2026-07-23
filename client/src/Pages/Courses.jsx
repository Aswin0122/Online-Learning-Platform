import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../context/LanguageContext';

export default function Courses() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollFormData, setEnrollFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses');
        const data = await res.json();
        setCourses(data);

        // Fetch wishlist if user is logged in
        const userData = localStorage.getItem('user');
        if (userData) {
          const user = JSON.parse(userData);
          const wishlistRes = await fetch(`/api/courses/wishlist/${user._id}`);
          if (wishlistRes.ok) {
            const wishlistData = await wishlistRes.json();
            setWishlist(wishlistData.map(c => c._id));
          }
        }
      } catch (error) {
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        const res = await fetch(`/api/courses/${courseId}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          alert('Course deleted successfully!');
          setCourses(courses.filter(course => course._id !== courseId));
        } else {
          alert('Error deleting course');
        }
      } catch (error) {
        alert('Error deleting course: ' + error.message);
      }
    }
  };

  const openEnrollModal = (course) => {
    setSelectedCourse(course);
    setShowEnrollModal(true);
    setEnrollFormData({
      fullName: user?.name || '',
      email: user?.email || '',
      phone: '',
      message: '',
    });
  };

  const closeEnrollModal = () => {
    setShowEnrollModal(false);
    setSelectedCourse(null);
    setEnrollFormData({
      fullName: '',
      email: '',
      phone: '',
      message: '',
    });
  };

  const handleEnrollChange = (e) => {
    setEnrollFormData({
      ...enrollFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!user || !user._id) {
      alert('Please log in to enroll in a course');
      return;
    }
    try {
      const res = await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: selectedCourse._id,
          userId: user._id,
        }),
      });
      if (res.ok) {
        alert('Successfully enrolled in the course!');
        closeEnrollModal();
      } else {
        const data = await res.json();
        alert(data.message || 'Error enrolling in course');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleWishlist = async (courseId, e) => {
    e.stopPropagation();
    if (!user || !user._id) {
      alert('Please log in to add to wishlist');
      return;
    }
    try {
      const isInWishlist = wishlist.includes(courseId);
      const endpoint = isInWishlist
        ? '/api/courses/wishlist/remove'
        : '/api/courses/wishlist/add';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, userId: user._id }),
      });

      if (res.ok) {
        if (isInWishlist) {
          setWishlist(wishlist.filter(id => id !== courseId));
        } else {
          setWishlist([...wishlist, courseId]);
        }
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleCourseClick = (course) => {
    navigate(`/courses/${course._id}`);
  };

  // Request Course Modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestFormData, setRequestFormData] = useState({
    courseTitle: '',
    category: 'Programming',
    description: '',
    level: 'Any',
  });

  const handleRequestChange = (e) => {
    setRequestFormData({ ...requestFormData, [e.target.name]: e.target.value });
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/course-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?._id || null,
          userName: user?.name || 'Anonymous',
          userEmail: user?.email || '',
          ...requestFormData,
        }),
      });
      if (res.ok) {
        alert('Course request submitted successfully! We will review it soon.');
        setShowRequestModal(false);
        setRequestFormData({ courseTitle: '', category: 'Programming', description: '', level: 'Any' });
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const categories = [
    { id: 'All', label: t('all') },
    { id: 'Programming', label: t('programming') },
    { id: 'Design', label: t('design') },
    { id: 'Data Science', label: t('data_science') },
    { id: 'Business', label: t('business') },
    { id: 'Marketing', label: t('marketing') }
  ];

  const filteredCourses = selectedCategory === 'All'
    ? courses
    : courses.filter(course => course.category === selectedCategory);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Modern Gradient Hero Section */}
      <section className="relative bg-slate-900 text-white py-24 px-4 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/20 blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/20 blur-[120px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight"
          >
            {t('explore_our_courses').split(' Courses')[0]} <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-400 to-purple-400">{t('courses')}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            {t('courses_hero_desc')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <button
              onClick={() => setShowRequestModal(true)}
              className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white font-bold px-8 py-3 rounded-full text-lg transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              {t('request_course')}
            </button>
            {user && (user.role === 'admin' || user.role === 'instructor') && (
              <button
                className="bg-linear-to-r from-teal-500 to-purple-600 hover:scale-105 text-white font-bold px-8 py-3 rounded-full text-lg transition-all duration-300 shadow-[0_0_20px_rgba(20,184,166,0.4)]"
                onClick={() => navigate('/add-course')}
              >
                {t('add_new_course')}
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Modern Filter Section */}
      <section className="py-6 px-4 bg-white border-b border-gray-200 sticky top-20 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex gap-3 justify-start md:justify-center min-w-max px-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${selectedCategory === cat.id
                    ? 'bg-slate-900 text-white shadow-md scale-105'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="py-16 px-4 min-h-[50vh]">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              {selectedCategory === 'All' ? t('all_courses') : `${t(selectedCategory.toLowerCase().replace(' ', '_')) || selectedCategory} ${t('courses')}`}
            </h2>
            <p className="text-gray-500 font-medium bg-gray-100 px-4 py-1 rounded-full text-sm">
              {filteredCourses.length} {t('results')}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <p className="text-gray-500 text-lg">{t('no_courses_found_category')}</p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filteredCourses.map((course) => (
                <motion.div
                   variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  key={course._id || course.id}
                  className="bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group cursor-pointer flex flex-col h-full"
                  onClick={() => handleCourseClick(course)}
                >
                  <div className="relative h-52 overflow-hidden bg-slate-200">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                      {t(course.category.toLowerCase().replace(' ', '_')) || course.category}
                    </span>

                    <button
                      onClick={(e) => handleWishlist(course._id, e)}
                      className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 hover:scale-110 shadow-lg ${wishlist.includes(course._id)
                          ? 'bg-rose-500 text-white'
                          : 'bg-white/80 text-gray-700 hover:bg-white'
                        }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={wishlist.includes(course._id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>

                    {user && user.role === 'admin' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course._id); }}
                        className="absolute bottom-4 right-4 bg-red-500/90 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-sm transition-colors shadow-lg z-10"
                      >
                        {t('delete')}
                      </button>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-grow relative">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-gray-500 font-medium mb-4">{t('instructor')}: {course.instructor}</p>

                    <div className="space-y-3 mb-5 text-sm">
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="bg-slate-100 px-2.5 py-1 rounded border border-slate-200 text-xs font-bold text-slate-600">{t((course.level || 'Beginner').toLowerCase())}</span>
                        <span className="flex items-center gap-1 font-medium">⏱ {course.duration || 'Flexible'}</span>
                      </div>
                      <div className="flex items-center justify-between text-gray-600 font-medium">
                        <span className="flex items-center gap-1">📚 {course.lessons || 0} {t('lessons')}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-amber-500 flex">
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={i < Math.round(course.rating || 0) ? "text-amber-500" : "text-gray-300"}>★</span>
                            ))}
                          </span>
                          <span className="text-xs">({course.reviews || 0})</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-2xl font-extrabold text-slate-900">{course.price === 0 || course.price === 0.00 ? t('free') : `₹${course.price || 0}`}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); openEnrollModal(course); }}
                        className="bg-slate-900 hover:bg-teal-500 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-colors shadow-md"
                      >
                        {t('enroll')}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 px-4 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl font-extrabold mb-4 tracking-tight">{t('newsletter_title')}</h2>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto font-light">
            {t('newsletter_desc')}
          </p>
          <form className="flex flex-col sm:flex-row gap-3 justify-center max-w-xl mx-auto">
            <input
              type="email"
              placeholder={t('enter_email')}
              className="flex-1 px-6 py-4 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-inner"
              required
            />
            <button
              type="submit"
              className="bg-teal-500 hover:bg-teal-400 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-[0_0_15px_rgba(20,184,166,0.5)]"
            >
              {t('subscribe')}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-blue-900">Learn</span>
              <span className="text-teal-500">ify</span>
            </h3>
            <p className="text-gray-400">{t('footer_desc')}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t('quick_links')}</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/about" className="hover:text-teal-400">{t('about')}</Link></li>
              <li><Link to="/courses" className="hover:text-teal-400">{t('courses')}</Link></li>
              <li><Link to="/teachers" className="hover:text-teal-400">{t('teachers')}</Link></li>
              <li><Link to="/blog" className="hover:text-teal-400">{t('blog')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t('support')}</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/faq" className="hover:text-teal-400">{t('faq')}</Link></li>
              <li><Link to="/support" className="hover:text-teal-400">{t('support')}</Link></li>
              <li><Link to="/contact" className="hover:text-teal-400">{t('contact')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t('contact')}</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Email: info@learnify.com</li>
              <li>Phone: +1 234 567 890</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
          <p>&copy; 2026 Learnify. All rights reserved.</p>
        </div>
      </footer>

      {/* Enrollment Modal */}
      {showEnrollModal && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-linear-to-r from-slate-800 to-slate-700 text-white p-6 sticky top-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{t('enroll_in_course')}</h2>
                  <p className="text-teal-400 font-semibold mt-1">{selectedCourse.title}</p>
                </div>
                <button
                  onClick={closeEnrollModal}
                  className="text-2xl font-bold hover:text-gray-300"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8">
              <form onSubmit={handleEnrollSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('full_name')} *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={enrollFormData.fullName}
                    onChange={handleEnrollChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('email')} *</label>
                  <input
                    type="email"
                    name="email"
                    value={enrollFormData.email}
                    onChange={handleEnrollChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('phone_number')}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={enrollFormData.phone}
                    onChange={handleEnrollChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('additional_message')}</label>
                  <textarea
                    name="message"
                    value={enrollFormData.message}
                    onChange={handleEnrollChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="Tell us why you're interested in this course..."
                    rows="4"
                  />
                </div>

                {/* Course Details Summary */}
                <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
                  <h4 className="font-bold text-slate-800 mb-3">{t('course_details')}</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>{t('category')}:</span>
                      <span className="font-semibold">{t(selectedCourse.category.toLowerCase().replace(' ', '_')) || selectedCourse.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('level')}:</span>
                      <span className="font-semibold">{t((selectedCourse.level || 'Beginner').toLowerCase())}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('duration')}:</span>
                      <span className="font-semibold">{selectedCourse.duration || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="font-bold">{t('price')}:</span>
                      <span className="font-bold text-teal-500">{selectedCourse.price === 0 || selectedCourse.price === 0.00 ? t('free') : `₹${selectedCourse.price || 0}`}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={closeEnrollModal}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-lg transition-colors"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-lg transition-colors"
                  >
                    {t('submit_enrollment')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Request Course Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-linear-to-r from-slate-800 to-slate-700 text-white p-6 sticky top-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{t('request_a_course')}</h2>
                  <p className="text-teal-400 font-semibold mt-1">{t('request_course_subtitle')}</p>
                </div>
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="text-2xl font-bold hover:text-gray-300"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="p-8">
              <form onSubmit={handleRequestSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('course_title')} *</label>
                  <input
                    type="text"
                    name="courseTitle"
                    value={requestFormData.courseTitle}
                    onChange={handleRequestChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none"
                    placeholder="e.g., Advanced Machine Learning"
                    required
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t('category')} *</label>
                    <select
                      name="category"
                      value={requestFormData.category}
                      onChange={handleRequestChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none"
                    >
                      <option value="Programming">{t('programming')}</option>
                      <option value="Design">{t('design')}</option>
                      <option value="Data Science">{t('data_science')}</option>
                      <option value="Business">{t('business')}</option>
                      <option value="Marketing">{t('marketing')}</option>
                      <option value="Other">{t('other')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t('level')}</label>
                    <select
                      name="level"
                      value={requestFormData.level}
                      onChange={handleRequestChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none"
                    >
                      <option value="Any">{t('any_level') || 'Any Level'}</option>
                      <option value="Beginner">{t('beginner')}</option>
                      <option value="Intermediate">{t('intermediate')}</option>
                      <option value="Advanced">{t('advanced')}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('description')} *</label>
                  <textarea
                    name="description"
                    value={requestFormData.description}
                    onChange={handleRequestChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none"
                    placeholder="Describe what you want to learn in this course..."
                    rows="4"
                    required
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-lg"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-lg"
                  >
                    {t('submit_request')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
