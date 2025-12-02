import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Star, 
  PlusCircle, 
  Video, 
  Trash2, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  Tag
} from 'lucide-react';

// --- Reusable Form Input ---
const FormInput = ({ label, id, name, value, onChange, ...props }) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 sm:text-sm"
      {...props}
    />
  </div>
);

const EditCourse = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('update');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API = import.meta.env.VITE_API_BASE_URL;

  // Fetch Course Metadata (Title, Price, etc.)
  const fetchCourseData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('accessToken');

    if (!token) {
      setError("Not authenticated");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = response.data;

      // Handle array vs object response
      if (Array.isArray(data) && data.length > 0) {
        setCourse(data[0]);
        setError(null);
      } else if (data && !Array.isArray(data)) {
        setCourse(data);
        setError(null);
      } else {
        setError("Course not found");
      }

    } catch (err) {
      console.error(err);
      setError("Failed to fetch course data.");
    } finally {
      setLoading(false);
    }
  }, [courseId, API]);

  useEffect(() => {
    fetchCourseData(); 
  }, [fetchCourseData]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-10 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3">
        <AlertCircle size={20} />
        {error}
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* --- Header / Hero Section --- */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Course Thumbnail */}
            <div className="w-full md:w-1/4 flex-shrink-0">
              <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden shadow-md border border-gray-100">
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
            </div>

            {/* Course Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex items-center gap-1">
                  <Tag size={12} /> {course.category || 'Uncategorized'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1">
                  <DollarSign size={12} /> {course.price > 0 ? course.price.toFixed(2) : 'Free'}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
              <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
              
              <div className="flex flex-wrap gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Users size={16} className="text-gray-400" />
                  <span>{course.enrolledStudents || 0} Students</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  <span>{course.avgRating ? course.avgRating.toFixed(1) : 'No ratings'} ({course.totalRatings})</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded-full bg-gray-200 overflow-hidden">
                    <img src={`https://ui-avatars.com/api/?name=${course.instructorName}`} alt="" />
                  </div>
                  <span>{course.instructorName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <nav className="flex space-x-8 overflow-x-auto">
            <TabButton 
              active={activeTab === 'update'} 
              onClick={() => setActiveTab('update')} 
              icon={<LayoutDashboard size={18} />} 
              label="Overview" 
            />
            <TabButton 
              active={activeTab === 'lessons'} 
              onClick={() => setActiveTab('lessons')} 
              icon={<BookOpen size={18} />} 
              label="Lessons" 
            />
            <TabButton 
              active={activeTab === 'enrollments'} 
              onClick={() => setActiveTab('enrollments')} 
              icon={<Users size={18} />} 
              label="Students" 
            />
            <TabButton 
              active={activeTab === 'reviews'} 
              onClick={() => setActiveTab('reviews')} 
              icon={<Star size={18} />} 
              label="Reviews" 
            />
          </nav>
        </div>
      </div>

      {/* --- Main Content Area --- */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[400px] p-6">
          {activeTab === 'update' && <CourseUpdateForm course={course} />}
          {activeTab === 'lessons' && (
            <LessonManager 
              courseId={courseId}
              API={API}
            />
          )}
          {activeTab === 'enrollments' && <EnrollmentViewer enrollments={course.enrollments || []} />}
          {activeTab === 'reviews' && <ReviewViewer reviews={course.reviews || []} />}
        </div>
      </main>
    </div>
  );
};

// --- Tab Helper ---
const TabButton = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${active ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
  >
    <span className={`mr-2 ${active ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}`}>{icon}</span>
    {label}
  </button>
);

// --- Content Components ---

const CourseUpdateForm = ({ course }) => (
  <div>
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-lg font-bold text-gray-900">Course Configuration</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</span>
        <p className="mt-1 text-gray-900 font-medium">{course.title}</p>
      </div>
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</span>
        <p className="mt-1 text-gray-900 font-medium">${course.price}</p>
      </div>
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 col-span-full">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</span>
        <p className="mt-1 text-gray-900">{course.description}</p>
      </div>
    </div>
  </div>
);

// --- UPDATED LESSON MANAGER ---
const LessonManager = ({ courseId, API }) => {
  const [lessonsList, setLessonsList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [form, setForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    duration: "00:00",
    position: 0, 
    previewAvailable: false,
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // 1. Fetch Lessons Function
  const fetchLessons = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('accessToken');
    try {
      // Hitting the GET endpoint provided
      const response = await axios.get(`${API}/api/courses/${courseId}/lessons`, {
         headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Based on your sample response, data is { courseId: 13, lessons: [...] }
      if (response.data && response.data.lessons) {
        setLessonsList(response.data.lessons);
        // Update form position based on new length
        setForm(prev => ({ ...prev, position: response.data.lessons.length + 1 }));
      }
    } catch (error) {
      console.error("Error fetching lessons:", error);
    } finally {
      setLoading(false);
    }
  }, [API, courseId]);

  // 2. Initial Load
  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  // 3. Handle Input Change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // 4. Handle Submit (Add Lesson)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    const token = localStorage.getItem('accessToken');

    const payload = {
      title: form.title,
      description: form.description,
      videoUrl: form.videoUrl,
      duration: form.duration,
      // The backend sends 'order', but usually expects 'position' or 'order' in POST. 
      // Keeping 'position' as per previous code, assuming backend maps it.
      position: parseInt(form.position, 10), 
      previewAvailable: Boolean(form.previewAvailable)
    };

    try {
      const response = await axios.post(
        `${API}/api/courses/${courseId}/lessons`, 
        payload, 
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data && response.data.success) {
        setMessage({ type: 'success', text: 'Lesson added successfully!' });
        setForm({
          title: "", description: "", videoUrl: "", duration: "00:00",
          position: lessonsList.length + 2, previewAvailable: false
        });
        // Refresh list
        fetchLessons();
      } else {
        // Fallback if success flag is missing but no error thrown
         setMessage({ type: 'success', text: 'Lesson added!' });
         fetchLessons();
      }

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Lesson Form */}
      <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-6">
        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-5">
          <PlusCircle className="text-blue-600" size={20} />
          Add New Lesson
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="col-span-2 md:col-span-1">
              <FormInput label="Lesson Title" id="title" name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Intro to Arrays" />
            </div>
            <div className="col-span-2 md:col-span-1">
              <FormInput label="Video URL" id="videoUrl" name="videoUrl" value={form.videoUrl} onChange={handleChange} required placeholder="https://..." />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="2"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all sm:text-sm"
                required
                placeholder="Brief summary of this lesson..."
              />
            </div>

            <div className="flex gap-4 col-span-2 md:col-span-1">
               <div className="flex-1">
                 <FormInput label="Duration" id="duration" name="duration" value={form.duration} onChange={handleChange} required />
               </div>
               <div className="flex-1">
                 <FormInput label="Order" id="position" name="position" type="number" value={form.position} onChange={handleChange} required />
               </div>
            </div>

            <div className="flex items-center md:justify-end col-span-2 md:col-span-1 md:pt-6">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="previewAvailable"
                  checked={form.previewAvailable}
                  onChange={handleChange}
                  className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-gray-700 font-medium">Free Preview?</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            {message ? (
              <span className={`text-sm flex items-center gap-1 ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {message.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
                {message.text}
              </span>
            ) : <span></span>}
            
            <button 
              type="submit" 
              disabled={submitting} 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
            >
              {submitting ? 'Processing...' : 'Add Lesson'}
            </button>
          </div>
        </form>
      </div>

      {/* Display Fetched Lessons */}
      <div>
        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen size={20} className="text-gray-500"/>
          Curriculum ({lessonsList.length})
        </h4>
        
        {loading ? (
           <div className="text-center py-4 text-gray-500">Loading lessons...</div>
        ) : lessonsList.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-xl">
            <p className="text-gray-500">No lessons added yet.</p>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 bg-white shadow-sm">
            {/* Sorted by 'order' from your JSON */}
            {lessonsList.sort((a,b) => a.order - b.order).map((lesson) => (
              <div key={lesson.id} className="group p-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                  {/* Display 'order' or fallback to index */}
                  {lesson.order !== undefined ? lesson.order : '#'}
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="font-medium text-gray-900 truncate">{lesson.title}</h5>
                  <p className="text-xs text-gray-500 truncate flex items-center gap-1 mt-1">
                    <Video size={12} /> 
                    {/* Display duration from JSON */}
                    <span className="ml-1">Duration: {lesson.duration}</span>
                    {lesson.previewAvailable && <span className="ml-2 text-green-600 font-medium">• Free Preview</span>}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                   <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all" title="Delete Lesson">
                     <Trash2 size={18} />
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const EnrollmentViewer = ({ enrollments }) => (
  <div>
    <h3 className="text-lg font-bold text-gray-900 mb-4">Student List</h3>
    {enrollments.length === 0 ? (
       <p className="text-gray-500 italic">No students enrolled yet.</p>
    ) : (
      <ul className="list-disc pl-5">
          {enrollments.map(e => <li key={e.id}>{e.student}</li>)}
      </ul>
    )}
  </div>
);

const ReviewViewer = ({ reviews }) => (
  <div>
    <h3 className="text-lg font-bold text-gray-900 mb-6">Student Feedback</h3>
    {reviews.length === 0 ? (
       <p className="text-gray-500 italic">No reviews yet.</p>
    ) : (
       <p>Reviews loaded.</p>
    )}
  </div>
);

export default EditCourse;