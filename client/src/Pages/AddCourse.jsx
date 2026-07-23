import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FaStar, FaClock, FaBook } from 'react-icons/fa';

export default function AddCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Programming',
    instructor: '',
    price: '',
    currency: 'INR',
    image: '',
    level: 'Beginner',
    duration: '',
    lessons: '',
    rating: 0,
    reviews: 0,
    students: 0,
    isPublished: true,
    content: []
  });
  const [newLesson, setNewLesson] = useState({ title: '', videoUrl: '', duration: '15:00' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchCourse = async () => {
        try {
          const res = await fetch(`/api/courses/${id}`);
          const data = await res.json();
          if (res.ok) {
            setFormData({
              title: data.title || '',
              description: data.description || '',
              category: data.category || 'Programming',
              instructor: data.instructor || '',
              price: data.price || '',
              currency: data.currency || 'INR',
              image: data.image || '',
              level: data.level || 'Beginner',
              duration: data.duration || '',
              lessons: data.lessons || '',
              rating: data.rating || 0,
              reviews: data.reviews || 0,
              students: data.students || 0,
              isPublished: data.isPublished !== undefined ? data.isPublished : true,
              content: data.content || [],
            });
          }
        } catch (error) {
          console.error('Error fetching course:', error);
        }
      };
      fetchCourse();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const defaultCourse = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        instructor: formData.instructor,
        price: parseFloat(formData.price) || 0,
        currency: formData.currency,
        image: formData.image,
        level: formData.level,
        duration: formData.duration,
        lessons: parseInt(formData.lessons) || 0,
        rating: parseFloat(formData.rating) || 0,
        students: formData.students || 0,
        reviews: parseInt(formData.reviews) || 0,
        isPublished: formData.isPublished,
        content: formData.content,
      };

      let res;
      if (isEditMode) {
        res = await fetch(`/api/courses/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(defaultCourse),
        });
      } else {
        res = await fetch('/api/courses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(defaultCourse),
        });
      }

      if (res.ok) {
        alert(isEditMode ? 'Course updated!' : 'Course added!');
        navigate('/courses');
      } else {
        const data = await res.json();
        alert(data.message || 'Error saving course');
      }
    } catch (error) {
      alert('Error saving course: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const addLesson = () => {
    let url = newLesson.videoUrl.trim();
    if (!newLesson.title || !url) return;

    // Helper to clean up YouTube URLs to a standard embed format or just the ID
    const getCleanUrl = (input) => {
      if (input.includes('<iframe')) {
        const srcMatch = input.match(/src="([^"]+)"/);
        input = srcMatch ? srcMatch[1] : input;
      }
      
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = input.match(regExp);
      if (match && match[2]) {
        const id = match[2].substring(0, 11);
        if (id.length === 11) return `https://www.youtube.com/embed/${id}`;
      }
      return input;
    };

    const cleanedUrl = getCleanUrl(url);
    
    setFormData({
      ...formData,
      content: [...formData.content, { ...newLesson, videoUrl: cleanedUrl }]
    });
    setNewLesson({ title: '', videoUrl: '', duration: '15:00' });
  };

  const removeLesson = (index) => {
    setFormData({
      ...formData,
      content: formData.content.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-linear-to-r from-slate-800 to-slate-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {isEditMode ? 'Edit' : 'Add'} <span className="text-teal-400">New Course</span>
          </h1>
          <p className="text-xl text-gray-200">
            Fill in the course details below to create and publish your new course.
          </p>
          <Link to="/courses" className="mt-6 inline-block text-teal-400 hover:text-teal-300 font-semibold">
            ← Back to Courses
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form - 2 columns */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 space-y-6">
              {/* Course Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Course Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                  placeholder="e.g., Complete Web Development Bootcamp"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                  placeholder="Describe your course in detail..."
                  rows="4"
                  required
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Image URL *</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                  placeholder="https://example.com/course-image.jpg"
                  required
                />
              </div>

              {/* Instructor & Category */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Instructor Name *</label>
                  <input
                    type="text"
                    name="instructor"
                    value={formData.instructor}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="e.g., John Smith"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                  >
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Business">Business</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Level & Duration */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Level *</label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration *</label>
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="e.g., 8 weeks"
                    required
                  />
                </div>
              </div>

              {/* Price & Lessons */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="999"
                    step="1"
                    min="0"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter 0 for free course</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Lessons *</label>
                  <input
                    type="number"
                    name="lessons"
                    value={formData.lessons}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="e.g., 64"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Rating & Reviews */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Initial Rating (0-5)</label>
                  <input
                    type="number"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="4.5"
                    step="0.1"
                    min="0"
                    max="5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Reviews</label>
                  <input
                    type="number"
                    name="reviews"
                    value={formData.reviews}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:outline-none transition-colors"
                    placeholder="e.g., 2890"
                    min="0"
                  />
                </div>
              </div>

              {/* Curriculum Section */}
              <div className="pt-8 border-t border-gray-100">
                <h3 className="text-xl font-bold text-slate-800 mb-6">Course Curriculum</h3>
                
                {/* Lesson List */}
                <div className="space-y-3 mb-8">
                  {formData.content.map((lesson, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-700">{lesson.title}</p>
                          <p className="text-xs text-gray-500 truncate max-w-xs">{lesson.videoUrl}</p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => removeLesson(index)}
                        className="text-red-500 hover:text-red-700 font-bold p-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {formData.content.length === 0 && (
                    <p className="text-gray-500 text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      No lessons added yet.
                    </p>
                  )}
                </div>

                {/* Add New Lesson Form */}
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-slate-700 mb-4">Add New Lesson</h4>
                  <div className="grid gap-4">
                    <input
                      type="text"
                      placeholder="Lesson Title"
                      value={newLesson.title}
                      onChange={e => setNewLesson({...newLesson, title: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                    />
                    <input
                      type="url"
                      placeholder="YouTube Video URL"
                      value={newLesson.videoUrl}
                      onChange={e => setNewLesson({...newLesson, videoUrl: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={addLesson}
                      className="bg-slate-800 text-white font-bold py-2 rounded-lg hover:bg-slate-900 transition-colors"
                    >
                      + Add to Curriculum
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-linear-to-r from-teal-500 to-purple-600 hover:scale-[1.02] transition-all duration-300 text-white font-bold py-4 rounded-xl text-lg mt-8 shadow-lg shadow-teal-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (isEditMode ? 'Updating Course...' : 'Adding Course...') : (isEditMode ? 'Update Course' : 'Publish Course')}
              </button>
            </form>
          </div>

          {/* Preview Card - 1 column */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Live Preview</h3>
              {/* Course Card Preview - Matches Courses page design */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer">
                {/* Image Container with Category Badge */}
                <div className="relative h-48 overflow-hidden bg-gray-200">
                  {formData.image ? (
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-gray-200 to-gray-300">
                      <span className="text-gray-500 text-sm">Add image</span>
                    </div>
                  )}
                  {/* Category Badge */}
                  {formData.category && (
                    <span className="absolute top-3 right-3 bg-teal-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {formData.category}
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 flex flex-col h-full">
                  {/* Title */}
                  <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 min-h-14">
                    {formData.title || 'Your course title here...'}
                  </h3>

                  {/* Instructor */}
                  <p className="text-gray-500 text-sm mb-3 grow">
                    by <span className="font-semibold">{formData.instructor || 'Instructor name'}</span>
                  </p>

                  {/* Course Details */}
                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="bg-gray-100 px-2 py-1 rounded text-xs font-medium">
                        {formData.level}
                      </span>
                      <span className="text-gray-500">⏱ {formData.duration || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>📚 {formData.lessons || '0'} lessons</span>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">⭐ {formData.rating || '0'}</span>
                        {formData.reviews && (
                          <span className="text-xs text-gray-600">({formData.reviews})</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Price & Enroll Button */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-lg font-bold text-teal-500">
                      {formData.price == 0 || formData.price === '' ? 'FREE' : `₹${formData.price || '0'}`}
                    </span>
                    <button className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors">
                      Enroll
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
