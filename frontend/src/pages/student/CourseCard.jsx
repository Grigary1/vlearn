import React from 'react';
import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
  return (
    <Link 
      to={`/course-list/${course.id}`} 
      className="bg-white shadow-md rounded-lg overflow-hidden flex flex-col transition-transform duration-300 hover:shadow-xl hover:-translate-y-1"
    >
      {/* --- THUMBNAIL --- */}
      <img
        className="h-48 w-full object-cover"
        src={course.thumbnail}
        alt={course.title}
        // Fallback placeholder image if src fails
        onError={(e) => { 
          e.target.onerror = null; 
          e.target.src = 'https://placehold.co/600x400/e2e8f0/94a3b8?text=No+Image'; 
        }}
      />
      
      {/* --- CARD CONTENT --- */}
      <div className="p-4 flex-grow">
        <p className="text-xs text-blue-600 font-semibold uppercase">{course.category}</p>
        <h3 className="text-lg font-semibold text-gray-900 my-2 truncate" title={course.title}>
          {course.title}
        </h3>
        <p className="text-sm text-gray-500 mb-3">{course.difficulty}</p>
        
        <div className="flex justify-between items-center">
          <p className="text-xl font-bold text-gray-900">₹{course.price.toFixed(2)}</p>
          <div className="text-sm text-gray-500 flex items-center">
            <span className="text-yellow-500 mr-1">★</span> 
            {course.avgRating.toFixed(1)} ({course.totalRatings})
          </div>
        </div>
      </div>

      {/* --- CARD FOOTER --- */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        {/* In a real app, you might fetch instructor details, but here we just show the ID */}
        <p className="text-xs text-gray-500">Instructor ID: {course.instructorId}</p>
      </div>
    </Link>
  );
};

export default CourseCard;