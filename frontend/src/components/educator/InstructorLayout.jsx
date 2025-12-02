import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'


const InstructorLayout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* You could add a simple header/navbar here if you want */}
        {/* <header className="bg-white shadow p-4">Header</header> */}

        {/* The <Outlet> renders the active child route (Dashboard, MyCourses, etc.) */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default InstructorLayout