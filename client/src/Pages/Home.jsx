import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from '../context/LanguageContext';

export default function Home() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ students: 0, courses: 0, instructors: 0, countries: 1 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [studentsRes, coursesRes, instructorsRes] = await Promise.all([
          fetch('/api/user/students'),
          fetch('/api/courses'),
          fetch('/api/user/instructors')
        ]);
        
        const studentsData = await studentsRes.json();
        const coursesData = await coursesRes.json();
        const instructorsData = await instructorsRes.json();
        
        setStats({
          students: studentsData.length || 0,
          courses: coursesData.length || 0,
          instructors: instructorsData.length || 0,
          countries: 1
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    
    fetchStats();
  }, []);

  const features = [
    {
      icon: '📚',
      title: 'Expert Courses',
      description: 'Learn from industry experts with years of experience in their fields.',
    },
    {
      icon: '🎓',
      title: 'Certified Instructors',
      description: 'Get certified by completing courses from verified professionals.',
    },
    {
      icon: '💻',
      title: 'Online Learning',
      description: 'Access courses anytime, anywhere from your devices.',
    },
    {
      icon: '🏆',
      title: 'Career Growth',
      description: 'Boost your career with valuable skills and certifications.',
    },
  ];

  const courses = [
    {
      id: 1,
      title: 'Web Development Bootcamp',
      category: 'Programming',
      instructor: 'Dr. Angela Yu',
      lessons: 42,
      rating: 4.8,
      students: 12050,
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=350&fit=crop',
    },
    {
      id: 2,
      title: 'Data Science & Machine Learning',
      category: 'Data Science',
      instructor: 'Jose Portilla',
      lessons: 38,
      rating: 4.9,
      students: 9540,
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=350&fit=crop',
    },
    {
      id: 3,
      title: 'UI/UX Design Masterclass',
      category: 'Design',
      instructor: 'Gary Simon',
      lessons: 28,
      rating: 4.7,
      students: 7320,
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&h=350&fit=crop',
    },
  ];

  // Framer Motion Variants
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* Modern Gradient Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white min-h-[90vh] flex items-center">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/20 blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/20 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 py-20 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6 font-medium text-teal-300 text-sm">
                {t('ultimate_learning_exp')}
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight">
                {t('master_new_skills_with')} <br/>
                <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-400 to-purple-400">Learnify</span>
              </h1>
              <p className="text-xl text-gray-300 mb-10 max-w-lg leading-relaxed">
                {t('hero_desc')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  to="/courses" 
                  className="bg-linear-to-r from-teal-500 to-purple-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] text-center"
                >
                  {t('explore_courses')}
                </Link>
                <Link 
                  to="/about" 
                  className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 text-center"
                >
                  {t('learn_more')}
                </Link>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Floating Image Effect */}
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop" 
                  alt="Students collaborating" 
                  className="rounded-3xl shadow-2xl border border-white/10 h-[500px] object-cover w-full"
                />
              </motion.div>
              
              {/* Floating Statistics Badges */}
              <motion.div 
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-10 -left-10 bg-white text-slate-900 p-6 rounded-2xl shadow-xl shadow-black/20"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 text-2xl">🎓</div>
                  <div>
                    <h4 className="font-bold text-xl text-slate-800">100K+</h4>
                    <p className="text-gray-500 text-sm">{t('active_students')}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Udemy-Style Stats Banner */}
      <section className="bg-slate-800 py-10 border-y border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-700/50">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <p className="text-4xl font-extrabold text-white mb-1">{stats.students || "10K+"}</p>
              <p className="text-gray-400 font-medium">{t('happy_learners')}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <p className="text-4xl font-extrabold text-white mb-1">{stats.courses || "500+"}</p>
              <p className="text-gray-400 font-medium">{t('premium_courses')}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <p className="text-4xl font-extrabold text-white mb-1">{stats.instructors || "150+"}</p>
              <p className="text-gray-400 font-medium">{t('expert_instructors')}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
              <p className="text-4xl font-extrabold text-white mb-1">{stats.countries || "120+"}</p>
              <p className="text-gray-400 font-medium">{t('countries_reached')}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Modern Features Grid */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">{t('everything_to_excel')}</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">{t('excel_desc')}</p>
          </motion.div>

          <motion.div 
            variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div 
                key={index} variants={fadeUp}
                className="bg-slate-50 border border-slate-100 p-8 rounded-2xl transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl hover:shadow-slate-200 group relative overflow-hidden z-10"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-bl-full -z-10 transition-transform duration-500 group-hover:scale-150" />
                <div className="w-14 h-14 bg-white shadow-sm rounded-xl flex items-center justify-center text-3xl mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-800">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Udemy-Style Popular Courses */}
      <section className="py-24 px-4 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">{t('top_rated_courses')}</h2>
              <p className="text-xl text-gray-500">{t('top_rated_desc')}</p>
            </motion.div>
            <Link to="/courses" className="hidden md:inline-flex items-center text-teal-600 font-bold hover:text-teal-700 hover:underline mt-4 md:mt-0">
              {t('view_all_courses')} &rarr;
            </Link>
          </div>

          <motion.div 
            variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {courses.map((course) => (
              <motion.div 
                key={course.id} variants={fadeUp}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-1 group cursor-pointer flex flex-col h-full text-left"
              >
                <div className="relative overflow-hidden h-52">
                  <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                    {course.category}
                  </div>
                  {/* Subtle Dark Overlay on hover for a "Play" feel */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">{course.title}</h3>
                  <p className="text-sm text-gray-500 font-medium mb-4">{course.instructor}</p>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-amber-500 font-bold">{course.rating}</span>
                    <div className="flex text-amber-500 text-sm">★★★★★</div>
                    <span className="text-xs text-gray-400">({(course.students / 10).toFixed(0)} reviews)</span>
                  </div>

                  <div className="mt-auto border-t border-gray-100 pt-4 flex items-center justify-between text-sm font-medium text-gray-500">
                    <span className="flex items-center gap-1">⏱️ {course.lessons} Lessons</span>
                    <span className="flex items-center gap-1">👨‍🎓 {course.students.toLocaleString()} </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          
          <div className="mt-10 text-center md:hidden">
             <Link to="/courses" className="inline-flex items-center text-teal-600 font-bold hover:text-teal-700 hover:underline border border-teal-600 px-6 py-2 rounded-lg">
                {t('view_all_courses')}
             </Link>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA Section */}
      <section className="py-24 px-4 bg-slate-900 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              {t('ready_next_step')}
            <p className="text-xl mb-10 text-gray-300 font-light">
              {t('join_millions_desc')}
            </p>
            <Link 
              to="/signup" 
              className="inline-block bg-white text-slate-900 hover:bg-teal-50 px-10 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            >
              {t('signup_free')}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-gray-400 py-16 px-4 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6 cursor-pointer">
              <div className="w-8 h-8 flex items-center justify-center bg-linear-to-br from-teal-400 to-purple-600 rounded">
                <span className="font-bold text-white text-lg">L</span>
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                Learn<span className="text-teal-400">ify</span>
              </span>
            </Link>
              {t('footer_desc')}
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Learnify</h4>
            <ul className="space-y-4">
              <li><Link to="/about" className="hover:text-teal-400 transition-colors">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-teal-400 transition-colors">Courses</Link></li>
              <li><Link to="/teachers" className="hover:text-teal-400 transition-colors">Instructors</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Support</h4>
            <ul className="space-y-4">
              <li><Link to="/faq" className="hover:text-teal-400 transition-colors">FAQ</Link></li>
              <li><Link to="/support" className="hover:text-teal-400 transition-colors">Help Center</Link></li>
              <li><Link to="/contact" className="hover:text-teal-400 transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Legal</h4>
            <ul className="space-y-4 flex flex-col">
              <a href="#" className="hover:text-teal-400 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-teal-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-teal-400 transition-colors">Cookie Policy</a>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-800 text-center text-sm flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2026 Learnify, Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
             <span className="hover:text-white cursor-pointer">Twitter</span>
             <span className="hover:text-white cursor-pointer">LinkedIn</span>
             <span className="hover:text-white cursor-pointer">GitHub</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
