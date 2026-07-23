import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function FAQ() {
  const { t } = useTranslation();
  const [openQuestion, setOpenQuestion] = useState(null);

  const faqs = [
    {
      question: 'How do I enroll in a course?',
      answer: 'To enroll in a course, simply browse our course catalog, select the course you want to take, and click the "Enroll Now" button. You\'ll need to create an account or sign in if you haven\'t already.',
    },
    {
      question: 'Are the courses free or paid?',
      answer: 'We offer both free and paid courses. Some courses are available for free with basic content, while others require a one-time payment or subscription for full access including certificates.',
    },
    {
      question: 'How do I get a certificate?',
      answer: 'After completing a course and passing all assessments, you\'ll receive a digital certificate. You can download it from your dashboard or share it directly on LinkedIn.',
    },
    {
      question: 'Can I learn at my own pace?',
      answer: 'Yes! All our courses are self-paced. You can start and stop whenever you want, and your progress will be saved. You have lifetime access to the courses you enroll in.',
    },
    {
      question: 'Do you offer refunds?',
      answer: 'Yes, we offer a 30-day money-back guarantee for most paid courses. If you\'re not satisfied with a course, contact our support team within 30 days of purchase for a full refund.',
    },
    {
      question: 'What are the technical requirements?',
      answer: 'You\'ll need a computer or tablet with internet access. For coding courses, we recommend a modern web browser like Chrome, Firefox, or Safari. Some courses may require specific software which will be listed in the course description.',
    },
    {
      question: 'How do I contact an instructor?',
      answer: 'Each course has a discussion forum where you can ask questions. Instructors typically respond within 24-48 hours. You can also use our contact form for general inquiries.',
    },
    {
      question: 'Do you offer corporate training?',
      answer: 'Yes, we offer enterprise solutions for businesses. Contact our sales team at corporate@learnify.com to discuss custom training packages for your organization.',
    },
  ];

  const toggleQuestion = (index) => {
    setOpenQuestion(openQuestion === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-slate-800 to-slate-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {t('faq_title') || 'Frequently Asked Questions'}
          </h1>
          <p className="text-xl text-gray-200">
            {t('faq_hero_desc') || 'Find answers to the most common questions about our platform.'}
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
                <button
                  onClick={() => toggleQuestion(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between"
                >
                  <span className="font-semibold text-slate-800">{faq.question}</span>
                  <span className="text-teal-500 text-2xl">
                    {openQuestion === index ? '−' : '+'}
                  </span>
                </button>
                {openQuestion === index && (
                  <div className="px-6 pb-4 text-gray-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">
            Still have questions?
          </h2>
          <p className="text-gray-600 mb-8">
            Can't find the answer you're looking for? Our support team is here to help.
          </p>
          <Link 
            to="/contact" 
            className="inline-block bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Contact Us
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
