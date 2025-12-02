import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';

const MyEnrollments = () => {
  const { enrolledCourses, calculateCourseDuration } = useContext(AppContext);

  return (
    <div className="md:px-36 px-4 pt-10">
      {/* Header */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Enrollments</h1>

      {/* Scrollable Container for Table */}
      <div className="border border-gray-200 rounded-lg shadow-md overflow-hidden">
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full table-fixed">
            {/* Fixed Header */}
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Course</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Duration</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Progress</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>

            {/* Scrollable Body */}
            <tbody className="divide-y divide-gray-200">
              {enrolledCourses.map((course, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  {/* Course Title & Thumbnail */}
                  <td className="flex items-center gap-4 px-6 py-4">
                    <img
                      src={course.courseThumbnail}
                      alt={course.courseTitle}
                      className="w-16 h-16 sm:w-24 sm:h-24 object-cover rounded-md"
                    />
                    <div>
                      <p className="text-base font-medium text-gray-900">{course.courseTitle}</p>
                      <p className="text-sm text-gray-500">{course.instructor}</p>
                    </div>
                  </td>

                  {/* Duration */}
                  <td className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">
                    {calculateCourseDuration(course)}
                  </td>

                  {/* Progress Bar */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-blue-500 h-2.5 rounded-full"
                          style={{ width: `${(course.completedLectures / course.totalLectures) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">
                        {course.completedLectures}/{course.totalLectures} Lectures
                      </span>
                    </div>
                  </td>

                  {/* Status Button */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        course.status === 'Completed'
                          ? 'bg-green-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}
                    >
                      {course.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyEnrollments;