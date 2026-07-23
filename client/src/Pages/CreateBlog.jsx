import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function CreateBlog() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Technology',
    image: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'instructor' && parsedUser.role !== 'admin') {
        alert('Only instructors can create blog posts');
        navigate('/');
      } else {
        setUser(parsedUser);
      }
    } else {
      navigate('/signin');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.excerpt || !formData.content || !formData.image) {
      alert('Please fill in all fields');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userId: user._id,
          authorName: user.username,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Blog post created successfully!');
        navigate('/blog');
      } else {
        alert(data.message || 'Error creating blog post');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error creating blog post: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Create Blog Post</h1>
          <p className="text-gray-600 mt-2">Share your knowledge and insights with the community</p>
          <Link to="/blog" className="text-teal-500 hover:underline mt-2 inline-block">← Back to Blog</Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blog Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter an engaging title..."
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="Technology">Technology</option>
                      <option value="Learning Tips">Learning Tips</option>
                      <option value="Career">Career</option>
                      <option value="Design">Design</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
                    <input
                      type="text"
                      name="image"
                      value={formData.image}
                      onChange={handleChange}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt (Summary)</label>
                  <textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    placeholder="Brief summary for blog listings..."
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    rows="2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blog Content</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    placeholder="Write your blog content here..."
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    rows="10"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Publishing...' : 'Publish Blog Post'}
                </button>
              </form>
            </div>
          </div>

          {/* Preview */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow overflow-hidden sticky top-4">
              <h3 className="bg-slate-800 text-white px-4 py-2 font-semibold">Preview</h3>
              {formData.image && (
                <img src={formData.image} alt="Preview" className="w-full h-40 object-cover" />
              )}
              {!formData.image && (
                <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">Add image to see preview</span>
                </div>
              )}
              <div className="p-4">
                <span className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded">{formData.category}</span>
                <h4 className="font-bold text-slate-800 mt-2 line-clamp-2">
                  {formData.title || 'Your title here...'}
                </h4>
                <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                  {formData.excerpt || 'Your summary will appear here...'}
                </p>
                <p className="text-xs text-gray-500 mt-3">By: {user?.username}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-800 text-white py-8 px-4 mt-16">
        <div className="max-w-6xl mx-auto text-center text-gray-400">
          <p>&copy; 2026 Learnify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
