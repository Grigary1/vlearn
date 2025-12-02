import React, { useState, useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { FaUserCircle } from "react-icons/fa"; // user icon
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const { navigate: appNavigate } = useContext(AppContext);
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setDropdownOpen(false);
    navigate("/");
  };

  return (
    <div className="sticky top-0 flex items-center justify-between px-6 sm:px-12 md:px-20 lg:px-36 border-b border-gray-300 py-4 bg-cyan-100/70 shadow-sm z-50">
      
      {/* LEFT LOGO TEXT */}
      <h1
        onClick={() => appNavigate("/")}
        className="text-2xl font-bold text-blue-700 cursor-pointer"
      >
        V Learn
      </h1>

      {/* RIGHT USER ICON */}
      <div className="relative">
        <FaUserCircle
          size={32}
          className="text-gray-600 cursor-pointer hover:text-gray-800 transition"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        />

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 bg-white border shadow-md rounded-md w-40 py-2 flex flex-col text-gray-700 text-sm">
            <button
              className="px-4 py-2 text-left hover:bg-gray-100"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
