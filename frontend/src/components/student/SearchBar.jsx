import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiSearch } from 'react-icons/fi'; // Using react-icons to fix missing asset error

const SearchBar = () => {
  const navigate = useNavigate();
  // Using a fallback for the API URL to ensure compilation in all environments
  // You can revert this to import.meta.env.VITE_API_BASE_URL in your local Vite setup
  const API = import.meta.env.VITE_API_BASE_URL;

  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // --- 1. Debounce Logic ---
  useEffect(() => {
    if (!input.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      fetchSuggestions(input);
    }, 500); 

    return () => clearTimeout(delayDebounceFn);
  }, [input]);

  // --- 2. API Fetching (With Token) ---
  const fetchSuggestions = async (query) => {
    setLoading(true);
    setShowDropdown(true);
    
    // Retrieve token
    const token = localStorage.getItem('accessToken');
    
    // Create config object
    const config = {
      headers: { 
        Authorization: token ? `Bearer ${token}` : '' 
      }
    };

    try {
      const response = await axios.get(`${API}/api/search?key=${query}`, config);
      setSuggestions(response.data);
    } catch (error) {
      console.error("Search error:", error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  // --- 3. Handlers ---
  const onSearchHandler = (e) => {
    e.preventDefault();
    if(input.trim()) {
       setShowDropdown(false);
       navigate('/course-list/' + input); 
    }
  };

  const handleSuggestionClick = (courseId) => {
    setShowDropdown(false);
    navigate(`/course/${courseId}`);
  };

  return (
    <div className="relative max-w-xl w-full z-50">
      
      {/* Search Input Form */}
      <form onSubmit={onSearchHandler} className='w-full md:h-14 h-12 flex items-center bg-white border border-gray-500/20 rounded shadow-sm'>
        <div className='pl-3 text-gray-400'>
            <FiSearch size={20} />
        </div>
        
        <input 
          onChange={(e) => setInput(e.target.value)} 
          value={input} 
          type="text" 
          placeholder='Search for courses' 
          className='w-full h-full outline-none text-gray-500/80 px-3'
          onFocus={() => { if(input && suggestions.length > 0) setShowDropdown(true); }}
        />
        
        <button className='bg-blue-600 rounded text-white md:px-10 px-7 md:py-3 py-2 mx-1 cursor-pointer hover:bg-blue-700 transition' type='submit'>
          Search
        </button>
      </form>

      {/* --- 4. Suggestions Dropdown --- */}
      {showDropdown && (input.length > 0) && (
        <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-2 overflow-hidden max-h-80 overflow-y-auto">
          
          {loading ? (
             <div className="p-4 text-center text-gray-500 flex justify-center items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Searching...</span>
             </div>
          ) : (
            <>
              {suggestions.length > 0 ? (
                <ul>
                  {suggestions.map((course) => (
                    <li 
                      key={course.id}
                      onClick={() => handleSuggestionClick(course.id)}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-none flex justify-between items-center group"
                    >
                      <div>
                        <p className="text-gray-800 font-medium group-hover:text-blue-600 transition-colors">
                          {course.title}
                        </p>
                        <p className="text-xs text-gray-400">
                          Rating: {course.avgRating ? course.avgRating.toFixed(1) : "N/A"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No results found for "{input}"
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;