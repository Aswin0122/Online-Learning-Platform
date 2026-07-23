import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function CoursePlayer() {
  const { t } = useTranslation();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState('enrolled');
  const [user, setUser] = useState(null);
  const [previewLimitReached, setPreviewLimitReached] = useState(false);
  const [error, setError] = useState(null);
  const playerRef = useRef(null);
  const iframeRef = useRef(null);
  const [timer, setTimer] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [completedLessons, setCompletedLessons] = useState([]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      checkEnrollment(parsedUser._id);
    }
    fetchCourse();
  }, [courseId]);

  // YouTube API Integration
  useEffect(() => {
    if (!videoId || previewLimitReached) return;

    let player;
    const onPlayerStateChange = (event) => {
      // YT.PlayerState.ENDED is 0
      if (event.data === 0) {
        handleLessonComplete();
      }
    };

    const loadPlayer = () => {
      if (window.YT && window.YT.Player) {
        player = new window.YT.Player('youtube-player', {
          height: '100%',
          width: '100%',
          videoId: videoId,
          playerVars: {
            'autoplay': 1,
            'controls': 1,
            'rel': 0,
            'modestbranding': 1
          },
          events: {
            'onStateChange': onPlayerStateChange
          }
        });
      }
    };

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      window.onYouTubeIframeAPIReady = loadPlayer;
    } else {
      loadPlayer();
    }

    return () => {
      if (player && player.destroy) {
        player.destroy();
      }
    };
  }, [videoId, previewLimitReached]);

  // Preview Timer Logic
  useEffect(() => {
    let interval;
    if (!isEnrolled && !previewLimitReached && course) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= 300) {
            setPreviewLimitReached(true);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isEnrolled, previewLimitReached, course]);

  const fetchCourse = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setCourse(data);
      } else {
        setError('Course not found');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Failed to load course details');
    }
  };

  const checkEnrollment = async (userId) => {
    try {
      const res = await fetch(`/api/user/get-details/${userId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const enrollment = data.enrollments.find(en => en.courseId._id === courseId);
        if (enrollment) {
          setIsEnrolled(true);
          setEnrollmentStatus(enrollment.status);
          setCompletedLessons(enrollment.completedLessons || []);
        }
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };
  const handleLessonComplete = async () => {
    if (!user || completing) return;
    setCompleting(true);
    try {
      const res = await fetch('/api/courses/complete-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          courseId,
          lessonIndex: currentLessonIndex
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCompletedLessons(data.enrollment.completedLessons);
        setEnrollmentStatus(data.enrollment.status);
        
        // Auto-advance to next lesson if available
        if (currentLessonIndex < course.content.length - 1) {
          setCurrentLessonIndex(prev => prev + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } catch (error) {
      console.error('Error completing lesson:', error);
    } finally {
      setCompleting(false);
    }
  };

  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!course) return <div className="p-8 text-center">{t('loading')}</div>;

  const currentLesson = course.content[currentLessonIndex] || { title: 'Intro', videoUrl: '' };
  
  // Extract YouTube ID for embed
  const getYoutubeId = (url) => {
    if (!url) return null;
    
    // Handle iframe tags
    if (url.includes('<iframe')) {
      const match = url.match(/src="([^"]+)"/);
      url = match ? match[1] : url;
    }

    // Comprehensive regex for all YouTube URL formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    
    if (match && match[2]) {
      // The ID is exactly 11 characters
      const id = match[2].substring(0, 11);
      return id.length === 11 ? id : null;
    }
    return null;
  };

  const videoId = getYoutubeId(currentLesson.videoUrl);
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1&rel=0` : currentLesson.videoUrl;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row">
      {/* Video Player Section */}
      <div className="flex-1 flex flex-col">
        <div className="relative aspect-video min-h-[300px] md:min-h-[450px] bg-black shadow-2xl overflow-hidden">
          {videoId || currentLesson.videoUrl.startsWith('http') || currentLesson.videoUrl.includes('<iframe') ? (
            <div className="w-full h-full">
              {previewLimitReached ? (
                <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-8 text-center z-50 backdrop-blur-sm">
                  <div className="text-6xl mb-6">🔒</div>
                  <h2 className="text-3xl font-bold mb-4">Preview Limit Reached</h2>
                  <p className="text-gray-400 mb-8 max-w-md">
                    You've enjoyed 5 minutes of this lesson. To continue watching and get full access to the course materials, please enroll now.
                  </p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => navigate(`/courses/${courseId}`)}
                      className="bg-teal-500 hover:bg-teal-600 px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-teal-500/20"
                    >
                      Enroll Now - ₹{course.price}
                    </button>
                    <button 
                      onClick={() => { setPreviewLimitReached(false); setTimer(0); }} 
                      className="text-gray-400 hover:text-white underline"
                    >
                      Watch Again
                    </button>
                  </div>
                </div>
              ) : (
                <div id="youtube-player" className="w-full h-full"></div>
              )}
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 flex-col gap-4">
              <span className="text-6xl">🎞️</span>
              <p>No valid video URL provided for this lesson.</p>
            </div>
          )}
        </div>
        
        <div className="p-8 flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-4">{currentLesson.title}</h1>
            <p className="text-gray-400 leading-relaxed max-w-3xl">
              {course.description}
            </p>
          </div>

          {isEnrolled && enrollmentStatus !== 'completed' && (
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 backdrop-blur-sm self-stretch md:self-auto flex flex-col items-center justify-center text-center">
              <p className="text-xs text-gray-500 mb-4">Lesson {currentLessonIndex + 1} of {course.content.length}</p>
              <button 
                onClick={handleLessonComplete}
                disabled={completing}
                className="w-full bg-teal-500 hover:bg-teal-600 disabled:opacity-50 transition-all px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-teal-500/20 flex items-center gap-2"
              >
                {completing ? 'Processing...' : (currentLessonIndex === course.content.length - 1 ? 'Finish Course' : 'Complete & Next')} 
                {!completing && <span>→</span>}
              </button>
            </div>
          )}

          {/* Certificate Claim Button */}
          {isEnrolled && enrollmentStatus === 'completed' && (
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-teal-500/20 backdrop-blur-sm self-stretch md:self-auto flex flex-col items-center justify-center text-center">
              <div className="text-3xl mb-2">🎓</div>
              <h3 className="font-bold text-lg mb-1">Course Completed!</h3>
              <p className="text-xs text-gray-500 mb-4">Congratulations! You've earned your certificate.</p>
              <button 
                onClick={() => navigate(`/student/certificates/${courseId}`)}
                className="w-full bg-linear-to-r from-teal-500 to-purple-600 hover:scale-105 transition-all px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-teal-500/20"
              >
                Claim Certificate
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar - Course Content */}
      <div className="w-full md:w-80 lg:w-96 bg-slate-900 border-l border-slate-800 flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold">{course.title}</h2>
          <p className="text-sm text-gray-500 mt-1">{course.content.length} Lessons</p>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {course.content.map((lesson, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentLessonIndex(index);
                setPreviewLimitReached(false);
              }}
              className={`w-full flex items-center gap-4 p-4 text-left border-b border-white/5 transition-all
                ${currentLessonIndex === index ? 'bg-teal-500/10 border-l-4 border-l-teal-500' : 'hover:bg-white/5'}`}
            >
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold
                ${currentLessonIndex === index ? 'bg-teal-500 text-white' : 'bg-slate-800 text-gray-500'}`}>
                {index + 1}
              </span>
              <div className="flex-1">
                <p className={`font-semibold ${currentLessonIndex === index ? 'text-teal-400' : 'text-gray-300'}`}>
                  {lesson.title}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-gray-500">Video Content</p>
                  {completedLessons.includes(index) && (
                    <span className="text-teal-500 text-xs">✓ Done</span>
                  )}
                </div>
              </div>
            </button>
          ))}
          {course.content.length === 0 && (
            <div className="p-8 text-center text-gray-500">No lessons available yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
