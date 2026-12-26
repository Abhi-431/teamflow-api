import React from 'react'
import { Search,Bell,UserRound } from 'lucide-react'
const DashboardNavbar = () => {
  return (
    <header className=' h-20 bg-[#0d1220] border-b border-slate-800 px-8 flex items-center justify-between '>
      <div>
        <h1 className="text-xl font-semibold text-white">
          Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          Welcome back! Here's your overview.
        </p>
      </div>
       <div className="flex items-center gap-5">

        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-lg">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-white w-40 placeholder:text-slate-500"
          />
        </div>

        {/* Notification */}
        <button className="text-slate-400 hover:text-white">
          <Bell size={21} />
        </button>

        {/* Profile */}
        <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center">
          <UserRound size={19} className="text-white" />
        </div>

      </div>
    </header>
  )
}

export default DashboardNavbar
