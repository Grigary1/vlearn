import React, { useEffect, useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiStar, FiUser, FiClock, FiFilter } from 'react-icons/fi';
import SearchBar from '../../components/student/SearchBar';

const CoursesList = () => {
  const { navigate } = useContext(AppContext);
  const API = import.meta.env.VITE_API_BASE_URL; // Ensure this is set in .env

  // State
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(0); // Spring Boot uses 0-based indexing
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 7; // As requested

  // Fetch Data Function
  const fetchCourses = async (page) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      // Note: If this is a public page, you might not need the Authorization header.
      // If your backend requires it, keep it. Otherwise, remove the headers object.
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const response = await axios.get(
        `${API}/api/courses?page=${page}&size=${pageSize}`,
        config
      );

      const data = response.data;
      setCourses(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError("Failed to load courses.");
      setLoading(false);
    }
  };

  // Initial Load & Page Change
  useEffect(() => {
    fetchCourses(currentPage);
    window.scrollTo(0, 0); // Scroll to top on page change
  }, [currentPage]);

  // Pagination Handlers
  const handlePrevPage = () => {
    if (currentPage > 0) setCurrentPage(prev => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) setCurrentPage(prev => prev + 1);
  };

  // Render Loading
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
      </div>
    );
  }

  // Render Error
  if (error) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold text-red-600">Error</h2>
        <p className="text-gray-600">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Explore Courses</h1>
            <p className="text-gray-500 mt-1">Found {totalElements} results</p>
          </div>
          
          {/* Optional: Search/Filter Placeholder (Visual only for now) */}
          <div className="mt-4 md:mt-0 flex gap-3">
             <div className="relative">
              <SearchBar/>
               {/* <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
               <input 
                 type="text" 
                 placeholder="Search..." 
                 className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
               /> */}
             </div>
             {/* <button className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 flex items-center gap-2">
               <FiFilter /> Filter
             </button> */}
          </div>
        </div>

        {/* --- Course Grid --- */}
        {courses.length === 0 ? (
          <div className="text-center py-20">
             <p className="text-gray-500 text-lg">No courses found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((course) => (
              <div 
                key={course.id} 
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 overflow-hidden flex flex-col"
              >
                {/* Thumbnail */}
                <div className="relative h-48 bg-gray-200 overflow-hidden group">
                  <img 
                    src={course.thumbnail || 'https://via.placeholder.com/400x250?text=No+Image'} 
                    alt={course.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-2 left-2">
                     <span className="px-2 py-1 bg-white/90 backdrop-blur text-xs font-bold text-gray-800 rounded uppercase tracking-wider">
                        {course.category}
                     </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors">
                      <Link to={`/course/${course.id}`}>
                        {course.title}
                      </Link>
                    </h3>
                  </div>

                  <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                    {course.description}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                    <div className="flex items-center gap-1 text-yellow-500 font-medium">
                      <FiStar className="fill-current" size={14} />
                      <span>{course.avgRating.toFixed(1)}</span>
                      <span className="text-gray-400">({course.totalRatings})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        course.difficulty === 'BEGINNER' ? 'bg-green-100 text-green-700' :
                        course.difficulty === 'INTERMEDIATE' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {course.difficulty}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500">Price</span>
                      <span className="text-lg font-bold text-gray-900">
                        {course.price > 0 ? `$${course.price.toFixed(2)}` : 'Free'}
                      </span>
                    </div>
                    <Link 
                      to={`/course/${course.id}`}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- Pagination Controls --- */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-center items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 0}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            
            <div className="flex gap-1">
              {/* Page Numbers */}
              {[...Array(totalPages)].map((_, idx) => {
                 // Logic to hide pages if too many (optional simplifiction)
                 if (totalPages > 7 && Math.abs(currentPage - idx) > 2 && idx !== 0 && idx !== totalPages - 1) {
                    if (Math.abs(currentPage - idx) === 3) return <span key={idx} className="px-2 py-2 text-gray-400">...</span>;
                    return null;
                 }

                 return (
                   <button
                     key={idx}
                     onClick={() => setCurrentPage(idx)}
                     className={`w-10 h-10 rounded-md flex items-center justify-center text-sm font-medium transition-colors ${
                       currentPage === idx 
                         ? 'bg-blue-600 text-white shadow-md' 
                         : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                     }`}
                   >
                     {idx + 1}
                   </button>
                 );
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages - 1}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesList;