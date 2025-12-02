import React, { useState } from 'react'
import { Link } from 'react-router-dom'

import { RxPencil1, RxTrash } from 'react-icons/rx'
import Modal from './Modal'

// Mock data until you hook up your API
const mockCourses = [
  { id: 1, title: 'Spring Boot 101', students: 120, price: 49.99 },
  { id: 2, title: 'React for Beginners', students: 850, price: 99.99 },
  { id: 3, title: 'Advanced TailwindCSS', students: 310, price: 29.99 },
]

const MyCourses = () => {
  const [courses, setCourses] = useState(mockCourses)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)

  const handleDeleteClick = (course) => {
    setSelectedCourse(course)
    setIsModalOpen(true)
  }

  const confirmDelete = () => {
    // --- API Call ---
    // fetch(`/api/courses/${selectedCourse.id}`, { method: 'DELETE' })
    //   .then(() => { ... })
    
    setCourses(courses.filter(c => c.id !== selectedCourse.id))
    console.log('Deleting course:', selectedCourse.title)
    
    setIsModalOpen(false)
    setSelectedCourse(null)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Courses</h1>
      
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Students</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {courses.map((course) => (
              <tr key={course.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.students}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${course.price}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                  <Link 
                    to={`/edit-course/${course.id}`} 
                    className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                  >
                    <RxPencil1 className="mr-1" /> Edit
                  </Link>
                  <button 
                    onClick={() => handleDeleteClick(course)}
                    className="text-red-600 hover:text-red-900 inline-flex items-center"
                  >
                    <RxTrash className="mr-1" /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${selectedCourse?.title}"? This action cannot be undone.`}
      />
    </div>
  )
}

export default MyCourses