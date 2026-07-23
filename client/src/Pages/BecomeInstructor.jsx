import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function BecomeInstructor() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [formData, setFormData] = useState({
    bio: '',
    expertise: '',
    qualifications: '',
    experience: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      checkApplicationStatus(parsedUser._id);
    } else {
      navigate('/signin');
    }
  }, [navigate]);

  const checkApplicationStatus = async (userId) => {
    try {
      const res = await fetch('/api/instructor-application/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setApplicationStatus(data);
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.bio || !formData.expertise || !formData.qualifications || !formData.experience) {
      alert('Please fill in all fields');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        userId: user._id,
        ...formData,
      };
      
      console.log('Submitting application:', payload);

      const res = await fetch('/api/instructor-application/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      console.log('Response status:', res.status);
      const data = await res.json();
      console.log('Response data:', data);

      if (res.ok) {
        alert('Application submitted successfully!');
        setApplicationStatus(data.application);
        setFormData({ bio: '', expertise: '', qualifications: '', experience: '' });
      } else {
        alert(data.message || 'Error submitting application');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error submitting application: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  if (applicationStatus && applicationStatus.status === 'Approved') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
            <h1 className="text-3xl font-bold text-green-600 mb-4">Congratulations!</h1>
            <p className="text-gray-700 mb-6">Your application has been approved. You are now an instructor!</p>
            <button
              onClick={() => navigate('/instructor-dashboard')}
              className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg"
            >
              Go to Instructor Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (applicationStatus && applicationStatus.status === 'Pending') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
            <h1 className="text-3xl font-bold text-blue-600 mb-4">Application Pending</h1>
            <p className="text-gray-700 mb-6">Your application is under review. We'll notify you once the admin reviews it.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (applicationStatus && applicationStatus.status === 'Rejected') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <h1 className="text-3xl font-bold text-red-600 mb-4">Application Rejected</h1>
            <p className="text-gray-700 mb-2">Reason: {applicationStatus.rejectionReason || 'Not specified'}</p>
            <p className="text-gray-600 mb-6">You can reapply with better qualifications.</p>
            <button
              onClick={() => {
                setApplicationStatus(null);
                window.location.reload();
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg"
            >
              Reapply
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Become an Instructor</h1>
          <p className="text-gray-600 mb-8">Share your knowledge and help students learn. Apply to become an instructor on Learnify.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                required
                placeholder="Tell us about yourself..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows="4"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Expertise</label>
              <input
                type="text"
                name="expertise"
                value={formData.expertise}
                onChange={handleChange}
                required
                placeholder="e.g., Web Development, Data Science, etc."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Qualifications</label>
              <textarea
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                required
                placeholder="List your degrees, certifications, etc."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows="4"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Experience</label>
              <textarea
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                required
                placeholder="Describe your professional experience..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows="4"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
