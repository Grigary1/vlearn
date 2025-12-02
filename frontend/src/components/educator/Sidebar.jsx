import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  RxDashboard, 
  RxPlus,
  RxPerson
} from 'react-icons/rx' // Using react-icons for a nice touch

const SidebarLink = ({ to, icon, label }) => (
  <NavLink
    to={to}
    // 'sidebar-link' is a custom class in index.css for active state
    className={({ isActive }) => 
      `sidebar-link flex items-center p-3 rounded-lg text-gray-300 hover:bg-blue-600 ${isActive ? 'active' : ''}`
    }
  >
    {icon}
    <span className="ml-3">{label}</span>
  </NavLink>
)

const Sidebar = () => {
  return (
    <div className="flex flex-col w-64 h-full p-4 bg-gray-900 text-white">
      <div className="mb-8">
        <h2 className="text-2xl font-bold">V-Learn Admin</h2>
      </div>
      <nav className="flex flex-col space-y-2">
        <SidebarLink to="/dashboard" label="Dashboard" icon={<RxDashboard size={20} />} />
        <SidebarLink to="/educator/my-courses" label="My Courses" icon={<RxPlus size={20} />} />
        <SidebarLink to="/educator/create-course" label="Create Course" icon={<RxPlus size={20} />} />
        
        {/* Example of a link that would go to a sub-page of EditCourse */}
        {/* We'll handle this with tabs in the EditCourse page instead */}
      </nav>

      <div className="mt-auto">
        <SidebarLink to="/profile" label="My Profile" icon={<RxPerson size={20} />} />
      </div>
    </div>
  )
}

export default Sidebar