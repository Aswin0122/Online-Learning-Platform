import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function Teachers() {
  const { t } = useTranslation();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInstructorsAndCourses = async () => {
      try {
        const [instructorsRes, coursesRes] = await Promise.all([
          fetch('/api/user/instructors'),
          fetch('/api/courses')
        ]);
        
        const instructors = await instructorsRes.json();
        const courses = await coursesRes.json();
        
        // Map instructors to teacher format with course data
        const formattedTeachers = instructors.map((instructor) => {
          // Find courses by this instructor
          const instructorCourses = courses.filter(c => c.instructor === instructor.username);
          
          // Calculate total students and average rating
          const totalStudents = instructorCourses.reduce((sum, course) => sum + (course.students || 0), 0);
          
          // Only show rating if they have students, otherwise 0
          const avgRating = totalStudents > 0 && instructorCourses.length > 0
            ? (instructorCourses.reduce((sum, course) => sum + (course.rating || 0), 0) / instructorCourses.length).toFixed(2)
            : 0;
          
          return {
            id: instructor._id,
            name: instructor.username,
            expertise: instructor.expertise || 'Instructor',
            bio: instructor.bio || 'Expert instructor with valuable knowledge to share.',
            courses: instructorCourses.length,
            students: totalStudents,
            rating: parseFloat(avgRating),
            image: instructor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${instructor.username}`,
          };
        });
        
        setTeachers(formattedTeachers);
      } catch (error) {
        console.error('Error fetching instructors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstructorsAndCourses();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-slate-800 to-slate-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {t('our_teachers') || 'Our Teachers'}
          </h1>
          <p className="text-xl text-gray-200">
            {t('teachers_hero_desc') || 'Learn from industry experts with years of real-world experience.'}
          </p>
        </div>
      </section>

      {/* Teachers Grid */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading instructors...</p>
            </div>
          ) : teachers.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {teachers.map((teacher) => (
                <div key={teacher.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="p-6">
                    <img 
                      src={teacher.image} 
                      alt={teacher.name} 
                      className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                    />
                    <h3 className="text-xl font-semibold text-center text-slate-800 mb-1">
                      {teacher.name}
                    </h3>
                    <p className="text-teal-500 text-center font-medium mb-3">
                      {teacher.expertise}
                    </p>
                    <p className="text-gray-600 text-center mb-4 text-sm">
                      {teacher.bio}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-4">
                      <span>📚 {teacher.courses} Courses</span>
                      <span>👥 {teacher.students} Students</span>
                      <span>⭐ {teacher.rating.toFixed(1)}</span>
                    </div>
                    <button className="w-full mt-4 bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-lg transition-colors">
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No instructors available yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-teal-500 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">{t('become_instructor') || 'Become an Instructor'}</h2>
          <p className="text-xl mb-8">
            {t('share_knowledge_desc') || 'Share your knowledge with thousands of students worldwide.'}
          </p>
          <Link 
            to="/contact" 
            className="inline-block bg-white text-teal-500 hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Apply Now
          </Link>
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
