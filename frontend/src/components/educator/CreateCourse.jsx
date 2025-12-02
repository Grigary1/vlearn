import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Helper: slug generator
const createSlug = (title) =>
  title
    ?.toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || "";

export default function CreateCourse() {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    slug: "",
    difficulty: "BEGINNER",
    thumbnail: null,
  });

  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCourseData((prev) => {
      const newData = { ...prev, [name]: value };
      if (name === "title") newData.slug = createSlug(value);
      return newData;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setCourseData((prev) => ({ ...prev, thumbnail: file }));
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setError("You are not authenticated.");
      setLoading(false);
      return;
    }

    if (isNaN(+courseData.price)) {
      setError("Price must be a number.");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    Object.entries(courseData).forEach(([key, val]) => formData.append(key, val));

    try {
      const response = await axios.post(`${API_BASE_URL}/api/courses`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data?.success) {
        alert("Course created successfully!");
        navigate("/educator/my-courses");
      } else throw new Error(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-14 px-4 flex justify-center">
      <div className="w-full max-w-3xl bg-white shadow-lg border border-gray-100 rounded-2xl p-10 space-y-8">

        <h1 className="text-3xl font-semibold text-gray-800 text-center">
          Create New Course
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Title */}
          <div>
            <label className="text-sm font-medium text-gray-700">Course Title</label>
            <input
              name="title"
              value={courseData.title}
              onChange={handleChange}
              placeholder="e.g., Mastering Python for Beginners"
              required
              className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="text-sm font-medium text-gray-700">Slug (auto-generated)</label>
            <input
              readOnly
              value={courseData.slug}
              className="mt-1 w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              rows="4"
              value={courseData.description}
              onChange={handleChange}
              placeholder="Explain what students will learn and why this course is valuable"
              required
              className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            ></textarea>
          </div>

          {/* Category + Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">Category</label>
              <select
                name="category"
                value={courseData.category}
                onChange={handleChange}
                required
                className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select category</option>
                <option value="Programming">Programming</option>
                <option value="Data Science & AI">Data Science & AI</option>
                <option value="Machine Learning">Machine Learning</option>
                <option value="Cyber Security">Cyber Security</option>
                <option value="Finance & Investment">Finance & Investment</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Marketing">Marketing</option>
                <option value="Business & Entrepreneurship">Business & Entrepreneurship</option>
                <option value="Health & Psychology">Health & Psychology</option>
                <option value="Photography">Photography</option>
                <option value="Music">Music</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Price (USD)</label>
              <input
                name="price"
                type="number"
                step="0.01"
                value={courseData.price}
                onChange={handleChange}
                placeholder="e.g., 29.99"
                required
                className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="text-sm font-medium text-gray-700">Difficulty</label>
            <select
              name="difficulty"
              value={courseData.difficulty}
              onChange={handleChange}
              required
              className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="text-sm font-medium text-gray-700">Thumbnail Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
              className="mt-1 block w-full text-sm border border-gray-300 rounded-lg file:bg-blue-50 file:border-none file:px-4 file:py-2 file:rounded-md file:text-blue-600 hover:file:bg-blue-100"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 w-full h-40 object-cover rounded-lg border border-gray-200 shadow-sm"
              />
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-100 p-3 text-red-700 border border-red-300 rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Course 🚀"}
          </button>
        </form>
      </div>
    </div>
  );
}
