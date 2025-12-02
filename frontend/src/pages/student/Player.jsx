

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FiCheckCircle,
  FiMenu,
  FiChevronLeft,
  FiLoader,
  FiClock,
  FiPlayCircle,
  FiBookOpen,
  FiStar,
  FiMessageSquare,
  FiUser
} from 'react-icons/fi';

// --- Helper: Robust YouTube ID Extractor ---
const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// --- Helper: Format Seconds ---
const formatTime = (totalSeconds) => {
  if (!totalSeconds && totalSeconds !== 0) return "00:00";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  if (hours > 0) {
    return `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

// --- Component: Star Rating (Display & Input) ---
const StarRating = ({ rating, setRating, editable = false }) => {
  return (
    <div className="flex text-yellow-400">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!editable}
          onClick={() => editable && setRating(star)}
          className={`${editable ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} pr-1`}
        >
          {star <= rating ? (
            <FiStar className="fill-current w-5 h-5" />
          ) : (
            <FiStar className="text-gray-300 w-5 h-5" />
          )}
        </button>
      ))}
    </div>
  );
};

const Player = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_BASE_URL;

  // --- Main State ---
  const [courseData, setCourseData] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // --- Review State ---
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'reviews'
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  
  // Review Form State
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // --- 1. Fetch Course Data ---
  const fetchWatchData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('accessToken');
    try {
      const response = await axios.get(`${API}/api/courses/watch/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data || {};

      const safeLessons = (data.lessons || []).map((l, idx) => ({
        ...l,
        title: l.title || `Lesson ${idx + 1}`,
        duration: Number(l.durationSeconds || 0),
        videoUrl: l.videoUrl || '', 
        position: Number(l.position ?? idx),
        completed: !!l.completed,
        uniqueKey: `${l.id}-${idx}` 
      }));

      safeLessons.sort((a, b) => a.position - b.position);

      const processedData = { ...data, lessons: safeLessons };
      setCourseData(processedData);

      if (safeLessons.length > 0) {
        const firstUncompleted = safeLessons.find(l => !l.completed);
        setCurrentLesson(firstUncompleted || safeLessons[0]);
      }
    } catch (err) {
      console.error("Error fetching course:", err);
      setError("Failed to load course content.");
    } finally {
      setLoading(false);
    }
  }, [courseId, API]);

  useEffect(() => {
    fetchWatchData();
  }, [fetchWatchData]);

  // --- 2. Fetch Reviews ---
  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    const token = localStorage.getItem('accessToken');
    try {
      const response = await axios.get(`${API}/api/viewReview/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(response.data || []);
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  }, [courseId, API]);

  // Trigger fetch when tab changes to reviews
  useEffect(() => {
    if (activeTab === 'reviews') {
      fetchReviews();
    }
  }, [activeTab, fetchReviews]);

  // --- 3. Submit Review ---
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (userRating === 0) return alert("Please select a star rating");
    
    setIsSubmittingReview(true);
    const token = localStorage.getItem('accessToken');

    try {
      const payload = {
        courseId: Number(courseId),
        rating: userRating,
        comment: userComment
      };

      const response = await axios.post(`${API}/api/addReview`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data && response.data.success) {
        // Reset form
        setUserRating(0);
        setUserComment('');
        // Refresh reviews list
        fetchReviews();
        alert("Review submitted successfully!");
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      alert("Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // --- Mark Lesson Complete ---
  const handleMarkCompleted = async (lesson) => {
    const token = localStorage.getItem('accessToken');
    try {
      setCourseData(prev => ({
        ...prev,
        lessons: prev.lessons.map(l => 
          l.uniqueKey === lesson.uniqueKey ? { ...l, completed: true } : l
        )
      }));
      
      if (currentLesson.uniqueKey === lesson.uniqueKey) {
        setCurrentLesson(prev => ({ ...prev, completed: true }));
      }

      await axios.put(`${API}/api/progress/${courseId}/${lesson.id}`, {}, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
    } catch (err) {
      console.error("Failed to update progress", err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <FiLoader className="w-10 h-10 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="font-medium">Loading Classroom...</p>
        </div>
      </div>
    );
  }

  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
  if (!courseData) return null;

  const videoId = currentLesson ? getYouTubeId(currentLesson.videoUrl) : null;
  const totalLessons = courseData.lessons.length;
  const completedLessons = courseData.lessons.filter(l => l.completed).length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 shrink-0 z-30 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/my-enrollments')} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
            <FiChevronLeft size={22} />
          </button>
          <div className="hidden md:block">
            <h1 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-0.5">{courseData.category || 'Course'}</h1>
            <h2 className="text-base font-bold text-gray-800 truncate max-w-md">{courseData.title}</h2>
          </div>
        </div>
        <div className="hidden md:flex flex-col w-48 mr-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Progress</span><span>{progressPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-green-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
            </div>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded text-gray-700 lg:hidden">
          <FiMenu size={24} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left Column: Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-gray-100 scrollbar-hide">
          
          {/* Video Player */}
          <div className="w-full bg-black shadow-lg relative" style={{ paddingTop: '56.25%' }}>
            {videoId ? (
              <iframe className="absolute top-0 left-0 w-full h-full" src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&showinfo=0&autoplay=1`} title={currentLesson.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
            ) : (
              <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center text-gray-500 bg-gray-900">
                <FiPlayCircle className="w-16 h-16 mb-4 opacity-30 text-white"/><p className="text-gray-400">Video content unavailable</p>
              </div>
            )}
          </div>

          {/* Tab Navigation & Content */}
          <div className="p-6 lg:p-10 max-w-5xl mx-auto w-full">
            
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{currentLesson?.title}</h1>
                <div className="flex items-center text-sm text-gray-500 gap-4">
                    <span className="flex items-center gap-1"><FiBookOpen className="w-4 h-4" /> Lesson {currentLesson?.position + 1}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span>Instructor: {courseData.instructor?.fullname}</span>
                </div>
              </div>
              <button
                onClick={() => !currentLesson?.completed && handleMarkCompleted(currentLesson)}
                disabled={currentLesson?.completed}
                className={`shrink-0 px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-sm ${
                  currentLesson?.completed ? 'bg-green-100 text-green-700 border border-green-200 cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 active:transform active:scale-95'
                }`}
              >
                {currentLesson?.completed ? <> <FiCheckCircle className="w-5 h-5" /> Completed </> : <> Mark as Complete </>}
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'overview' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'reviews' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Reviews & Ratings
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[300px]">
              
              {/* --- OVERVIEW TAB --- */}
              {activeTab === 'overview' && (
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fadeIn">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Description</h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {currentLesson?.description || courseData.description || "No description available for this lesson."}
                  </p>
                </div>
              )}

              {/* --- REVIEWS TAB --- */}
              {activeTab === 'reviews' && (
                <div className="space-y-8 animate-fadeIn">
                  
                  {/* Write a Review Section */}
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <FiMessageSquare className="text-blue-600"/> Write a Review
                    </h3>
                    <form onSubmit={handleReviewSubmit}>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                        <StarRating rating={userRating} setRating={setUserRating} editable={true} />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                        <textarea
                          rows="3"
                          className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                          placeholder="How was your experience with this course?"
                          value={userComment}
                          onChange={(e) => setUserComment(e.target.value)}
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                      </button>
                    </form>
                  </div>

                  {/* Reviews List */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Student Reviews ({reviews.length})</h3>
                    {reviewsLoading ? (
                       <div className="py-8 flex justify-center"><FiLoader className="animate-spin text-gray-400 w-6 h-6"/></div>
                    ) : reviews.length === 0 ? (
                       <div className="text-gray-500 italic py-4">No reviews yet. Be the first to review!</div>
                    ) : (
                      <div className="grid gap-4">
                        {reviews.map((review) => (
                          <div key={review.id} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex flex-col gap-2">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                                  <FiUser className="w-4 h-4"/>
                                </div>
                                <div>
                                  <span className="block font-semibold text-gray-900 text-sm">{review.studentName || 'Anonymous'}</span>
                                  <span className="block text-xs text-gray-400">
                                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Unknown Date'}
                                  </span>
                                </div>
                              </div>
                              <StarRating rating={review.rating} />
                            </div>
                            <p className="text-gray-600 text-sm mt-1 leading-relaxed bg-gray-50 p-3 rounded-md">
                              {review.comment}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className={`fixed lg:relative inset-y-0 right-0 w-80 lg:w-96 bg-white border-l border-gray-200 transform transition-transform duration-300 z-20 flex flex-col shadow-2xl lg:shadow-none ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between">
            <div><h3 className="font-bold text-gray-900">Course Content</h3><p className="text-xs text-gray-500">{completedLessons}/{totalLessons} completed</p></div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {courseData.lessons.map((lesson, index) => (
              <button key={lesson.uniqueKey} onClick={() => { setCurrentLesson(lesson); if (window.innerWidth < 1024) setSidebarOpen(false); }} className={`w-full flex items-start p-4 text-left border-b border-gray-50 hover:bg-gray-50 ${currentLesson?.uniqueKey === lesson.uniqueKey ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'border-l-4 border-l-transparent'}`}>
                <div className="mt-0.5 mr-3 shrink-0">{lesson.completed ? <FiCheckCircle className="text-green-500 w-5 h-5" /> : currentLesson?.uniqueKey === lesson.uniqueKey ? <FiPlayCircle className="text-blue-600 w-5 h-5 fill-current" /> : <div className="w-5 h-5 rounded-full border border-gray-300 text-[10px] flex items-center justify-center text-gray-500">{index + 1}</div>}</div>
                <div className="flex-1"><p className={`text-sm font-medium ${currentLesson?.uniqueKey === lesson.uniqueKey ? 'text-blue-800' : 'text-gray-700'}`}>{lesson.title}</p><span className="text-xs text-gray-400 flex items-center gap-1 mt-1"><FiClock className="w-3 h-3"/> {formatTime(lesson.duration)}</span></div>
              </button>
            ))}
          </div>
        </div>
        {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-10 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      </div>
    </div>
  );
};

export default Player;