import React from 'react'
import StatCard from './StatCard'


const Dashboard_educator = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value="1,250" />
        <StatCard title="Total Courses" value="22" />
        <StatCard title="Total Revenue" value="$45,800" />
        <StatCard title="Avg. Rating" value="4.7" />
      </div>
      {/* You would add charts and recent activity here */}
    </div>
  )
}

export default Dashboard_educator