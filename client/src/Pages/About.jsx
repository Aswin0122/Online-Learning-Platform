import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function About() {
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

  const team = [
    {
      name: 'Aswin',
      role: 'CEO & Founder',
    },
  ];
  const statsData = [
    { number: stats.students, label: t('active_students') },
    { number: stats.courses, label: t('courses_available') },
    { number: stats.instructors, label: t('expert_instructors') },
    { number: stats.countries, label: t('countries') },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-slate-800 to-slate-700 text-white py-20 px-4 animate-fade-in">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            {t('about')} <span className="text-teal-400">Learnify</span>
          </h1>
          <p className="text-xl text-gray-200">
            {t('hero_desc')}
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4 animate-fade-in">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-right">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">{t('our_mission')}</h2>
              <p className="text-gray-600 text-lg mb-4">
                {t('mission_desc_1')}
              </p>
              <p className="text-gray-600 text-lg">
                {t('mission_desc_2')}
              </p>
            </div>
            <div className="animate-slide-left">
              <img 
                src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=500&h=400&fit=crop" 
                alt="Our Mission" 
                className="rounded-lg shadow-xl hover:shadow-2xl transition-shadow duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-teal-500 text-white animate-slide-up-2">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {statsData.map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-4xl font-bold">{stat.number}</p>
              <p className="text-lg">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4 animate-slide-up-3">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-800 mb-12">
            {t('core_values')}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-teal-500/10">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-3 text-slate-800">{t('excellence')}</h3>
              <p className="text-gray-600">
                {t('excellence_desc')}
              </p>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-teal-500/10" style={{ animationDelay: '150ms' }}>
              <div className="text-4xl mb-4">🤝</div>
              <h3 className="text-xl font-semibold mb-3 text-slate-800">{t('community')}</h3>
              <p className="text-gray-600">
                {t('community_desc')}
              </p>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-teal-500/10" style={{ animationDelay: '300ms' }}>
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-semibold mb-3 text-slate-800">{t('innovation')}</h3>
              <p className="text-gray-600">
                {t('innovation_desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 bg-white animate-slide-up-1">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-800 mb-4">
            {t('meet_our_team')}
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            {t('team_desc')}
          </p>
          <div className="flex justify-center">
            <div className="flex justify-center">
              {team.map((member, index) => (
                <div key={index} className="text-center flex flex-col items-center">
                  <div className="w-32 h-32 rounded-full bg-linear-to-br from-teal-400 to-teal-600 mb-4 flex items-center justify-center">
                    <span className="text-4xl text-white font-bold">{member.name.charAt(0)}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">{member.name}</h3>
                  <p className="text-teal-500">{member.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-slate-800 text-white animate-slide-up-2">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">{t('join_learning_community')}</h2>
          <p className="text-xl text-gray-300 mb-8">
            {t('transform_future_desc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/courses" 
              className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/30"
            >
              {t('browse_courses')}
            </Link>
            <Link 
              to="/contact" 
              className="border-2 border-white hover:bg-white hover:text-slate-800 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              {t('contact_us')}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-blue-900">Learn</span>
              <span className="text-teal-500">ify</span>
            </h3>
            <p className="text-gray-400">Your trusted platform for online learning.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/about" className="hover:text-teal-400">About</Link></li>
              <li><Link to="/courses" className="hover:text-teal-400">Courses</Link></li>
              <li><Link to="/teachers" className="hover:text-teal-400">Teachers</Link></li>
              <li><Link to="/blog" className="hover:text-teal-400">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/faq" className="hover:text-teal-400">FAQ</Link></li>
              <li><Link to="/support" className="hover:text-teal-400">Support</Link></li>
              <li><Link to="/contact" className="hover:text-teal-400">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Email: info@learnify.com</li>
              <li>Phone: +1 234 567 890</li>
              <li>Address: 123 Learning St</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
          <p>&copy; 2026 Learnify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
