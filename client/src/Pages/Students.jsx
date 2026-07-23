import React from 'react';
import { Link } from 'react-router-dom';

export default function Students() {
  const testimonials = [
    {
      id: 1,
      name: 'Alex Thompson',
      role: 'Software Developer',
      company: 'Google',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      quote: 'Learnify transformed my career. The web development course helped me land my dream job at Google.',
    },
    {
      id: 2,
      name: 'Maria Garcia',
      role: 'Data Analyst',
      company: 'Amazon',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      quote: 'The data science courses are comprehensive and practical. Highly recommended for anyone looking to enter the field.',
    },
    {
      id: 3,
      name: 'James Wilson',
      role: 'UX Designer',
      company: 'Apple',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
      quote: 'The UI/UX design course gave me the skills I needed to transition from graphic design to product design.',
    },
    {
      id: 4,
      name: 'Sarah Chen',
      role: 'Marketing Manager',
      company: 'Microsoft',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      quote: 'The digital marketing courses helped me advance my career and become a marketing manager within a year.',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Active Students' },
    { number: '85%', label: 'Job Placement Rate' },
    { number: '4.8', label: 'Average Rating' },
    { number: '50+', label: 'Industry Partners' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-slate-800 to-slate-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Our <span className="text-teal-400">Students</span>
          </h1>
          <p className="text-xl text-gray-200">
            Join thousands of successful learners who transformed their careers with Learnify.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-teal-500 text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <p className="text-4xl font-bold">{stat.number}</p>
              <p className="text-lg">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-800 mb-12">
            Student Success Stories
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((student) => (
              <div key={student.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-4 mb-4">
                  <img 
                    src={student.image} 
                    alt={student.name} 
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-slate-800">{student.name}</h3>
                    <p className="text-gray-600">{student.role} at {student.company}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{student.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            Join our community of learners and transform your career today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/courses" 
              className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Browse Courses
            </Link>
            <Link 
              to="/signup" 
              className="border-2 border-slate-800 hover:bg-slate-800 text-slate-800 hover:text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Sign Up Free
            </Link>
          </div>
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
