import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import { RxPencil1, RxTrash, RxChevronLeft, RxChevronRight } from 'react-icons/rx';
import Modal from '../../components/educator/Modal';

// Reusable Select component for our filters
const FilterSelect = ({ label, value, onChange, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <select
      value={value}
      onChange={onChange}
      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
    >
      {children}
    </select>
  </div>
);

// New CourseCard sub-component for the grid
const CourseCard = ({ course, onDelete }) => {
  // Helper to format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden flex flex-col">
      {/* 1. THUMBNAIL ADDED */}
      <img
        className="h-48 w-full object-cover"
        src={course.thumbnail}
        alt={course.title}
        // Fallback placeholder image
        onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/600x400/e2e8f0/94a3b8?text=No+Image'; }}
      />
      {/* Content Area */}
      <div className="p-4 flex-grow">
        <p className="text-xs text-gray-500 uppercase">{course.category}</p>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate" title={course.title}>{course.title}</h3>
        <p className="text-sm text-gray-500 mb-3">{course.difficulty}</p>
        
        <div className="flex justify-between items-center mb-3">
          <p className="text-xl font-bold text-gray-900">${course.price.toFixed(2)}</p>
          <div className="text-sm text-gray-500 flex items-center">
            <span className="text-yellow-500 mr-1">★</span> {course.avgRating.toFixed(1)} ({course.totalRatings})
          </div>
        </div>
        <p className="text-xs text-gray-400">Created: {formatDate(course.createdAt)}</p>
      </div>
      {/* Footer with Actions */}
      <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end space-x-3">
        <Link
          to={`/educator/edit-course/${course.id}`}
          className="text-blue-600 hover:text-blue-900 inline-flex items-center text-sm font-medium"
        >
          <RxPencil1 className="mr-1" /> Edit
        </Link>
        <button
          onClick={() => onDelete(course)}
          className="text-red-600 hover:text-red-900 inline-flex items-center text-sm font-medium"
        >
          <RxTrash className="mr-1" /> Delete
        </button>
      </div>
    </div>
  );
};


const MyCourses = () => {
  // Data state
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({
    totalPages: 0,
    pageNumber: 0,
    first: true,
    last: true,
    totalElements: 0,
  });
  const API=import.meta.env.VITE_API_BASE_URL
  // Loading and Error state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // API Query state
  const [page, setPage] = useState(0); // API is 0-indexed
  const [size, setSize] = useState(10);
  const [sortDir, setSortDir] = useState('desc');
  const [sortBy, setSortBy] = useState('createdAt'); // Default sort field

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Data fetching logic, wrapped in useCallback
  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setError("You are not authenticated.");
      setLoading(false);
      return;
    }

    try {
      const params = { page, size, sortDir, sortBy };
      const response = await axios.get(`${API}/api/courses`, {
        params,
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setCourses(response.data.content);
      setPagination({
        totalPages: response.data.totalPages,
        pageNumber: response.data.pageNumber,
        first: response.data.first,
        last: response.data.last,
        totalElements: response.data.totalElements
      });

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Failed to fetch courses.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, size, sortDir, sortBy]); // Re-run if any of these change

  // useEffect to call fetchCourses
  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // --- Event Handlers ---
  const handleSortByChange = (e) => {
    setSortBy(e.target.value);
    setPage(0); // Reset to first page on sort change
  };

  const handleSortDirChange = (e) => {
    setSortDir(e.target.value);
    setPage(0); // Reset to first page on sort change
  };

  const handleSizeChange = (e) => {
    setSize(Number(e.target.value));
    setPage(0); // Reset to first page on size change
  };

  const handleDeleteClick = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCourse) return;
    const token = localStorage.getItem('accessToken');
    
    try {
      await axios.delete(`${API}/api/courses/${selectedCourse.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchCourses(); // Refresh the list
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Failed to delete course.";
      setError(errorMsg);
    } finally {
      setIsModalOpen(false);
      setSelectedCourse(null);
    }
  };

  // --- Pagination Button Component ---
  const PaginationControls = () => {
    //if (pagination.totalPages <= 1) return null; // Don't show if only 1 page

    const pageNumbers = Array.from({ length: pagination.totalPages }, (_, i) => i); // [0, 1, 2, ...]

    return (
      <nav className="flex items-center justify-center space-x-2 mt-8">
        {/* Previous Button */}
        <button
          onClick={() => setPage(page - 1)}
          disabled={pagination.first}
          className="w-10 h-10 flex items-center justify-center border rounded bg-white text-gray-700 border-gray-300 hover:bg-gray-50 disabled:opacity-50"
        >
          <RxChevronLeft />
        </button>

        {/* Page Number Buttons */}
        {pageNumbers.map(number => (
          <button
            key={number}
            onClick={() => setPage(number)}
            className={`w-10 h-10 flex items-center justify-center border rounded ${
              pagination.pageNumber === number
                ? 'bg-blue-600 text-white border-blue-600' // Active page
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50' // Inactive page
            }`}
          >
            {number + 1}
          </button>
        ))}

        {/* Next Button */}
        <button
          onClick={() => setPage(page + 1)}
          disabled={pagination.last}
          className="w-10 h-10 flex items-center justify-center border rounded bg-white text-gray-700 border-gray-300 hover:bg-gray-50 disabled:opacity-50"
        >
          <RxChevronRight />
        </button>
      </nav>
    );
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Courses ({pagination.totalElements})</h1>

      {/* --- Filter Controls --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-white rounded-lg shadow-md">
        <FilterSelect label="Sort By" value={sortBy} onChange={handleSortByChange}>
          <option value="createdAt">Date Created</option>
          <option value="title">Title</option>
          <option value="price">Price</option>
        </FilterSelect>
        <FilterSelect label="Direction" value={sortDir} onChange={handleSortDirChange}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </FilterSelect>
        <FilterSelect label="Page Size" value={size} onChange={handleSizeChange}>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={50}>50 per page</option>
        </FilterSelect>
      </div>

      {/* --- Error Display --- */}
      {error && (
        <div className="p-4 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* --- Loading Spinner --- */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* --- 2. GRID LAYOUT --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.length > 0 ? courses.map((course) => (
              <CourseCard 
                key={course.id} 
                course={course} 
                onDelete={handleDeleteClick}
              />
            )) : (
              <p className="col-span-full text-center text-gray-500">No courses found.</p>
            )}
          </div>

          {/* --- 3. NEW PAGINATION CONTROLS --- */}
          <PaginationControls />
        </>
      )}

      {/* --- Delete Confirmation Modal --- */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${selectedCourse?.title}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default MyCourses;