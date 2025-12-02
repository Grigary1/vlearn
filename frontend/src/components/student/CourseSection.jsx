import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CourseCard from './CourseCard'
import axios from 'axios'

const CourseSection = () => {
  const [courses, setCourses] = useState([])

  const API_URL = import.meta.env.VITE_API_BASE_URL
  const token = localStorage.getItem("accessToken")

  const fetchCourseSummaries = async () => {
    if (!API_URL) return console.error("VITE_API_BASE_URL is missing!")

    try {
      const res = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.data?.content) setCourses(res.data.content)
      else console.error("Unexpected API response:", res.data)
    } catch (error) {
      console.error("Failed to fetch courses:", error)
    }
  }

  useEffect(() => {
    fetchCourseSummaries()
  }, [])

  return (
    <section className="py-20 md:px-32 px-6">
      <h2 className="text-3xl md:text-4xl font-semibold text-gray-800">
        Explore top-rated courses
      </h2>

      <p className="text-gray-500 mt-3 md:text-lg text-sm">
        Learn from industry experts across programming, science, business, design,
        marketing and more. Grow your skills, unlock opportunities, and stay ahead
        in a fast-moving world.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
        {courses.slice(0, 4).map(course => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      <div className="flex justify-center mt-12">
        <Link
          to="/course-list"
          onClick={() => scrollTo(0, 0)}
          className="px-10 py-3 border border-gray-400 text-gray-700 rounded-md hover:bg-gray-100 transition font-medium"
        >
          Browse all courses
        </Link>
      </div>
    </section>
  )
}

export default CourseSection
