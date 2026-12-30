import React from 'react'
import { useAuth } from '../../hooks/useAuth';
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UsersRound,
  FolderKanban,
  ListTodo,
  Building2,
  Settings,
  Layers,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Employees",
    path: "/employees",
    icon: Users,
  },
  {
    name: "Teams",
    path: "/dashboard/teams",
    icon: UsersRound,
  },
  {
    name: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
  {
    name: "Tasks",
    path: "/tasks",
    icon: ListTodo,
  },
];

const Sidebar = () => {
  
  const {user,logout}=useAuth();
  const handleLogout=async()=>{
    try {
    await logout();
  } catch (error) {
    console.error("Logout failed:", error);
  }
  }
  return (
    <aside className='bg-[#0d1220] min-h-screen w-64 border border-r border-slate-800 flex flex-col '>
        {/* LOGO */}
        <div className='h-20 flex items-center gap-3 px-6 border-b border-slate-800 '>
            <div className='w-9 h-9 rounded-lg bg-violet-600 flex items-center justify-center tracking-tight leading-tight'>
                <Layers size={21} className='text-white'/>
            </div>
            <h1 className='text-xl font-bold text-white' >
                Nexora
            </h1>
        </div>

        {/* Navigations */}
        <nav className='flex-1 px-4 py-6 space-y-2'>
            <p className=' text-xs font-semibold text-slate-500 uppercase tracking-wider  px-3 mb-4 '>
                WorkSpace
            </p>
            {menuItems.map((items)=>{
                const Icon=items.icon;
                return(
                    <NavLink
                    key={items.name}
                    to={items.path}
                    end={items.path==='/'}
                    className={({isActive})=>`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all
                    ${
                        isActive
                        ?"bg-violet-600/15 text-violet-400 border border-violet-500/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`
                }
                    >
                        <Icon size={19} />
                        <span>{items.name}</span>
                    </NavLink>
                )
            })}

        </nav>
        {/* Bottom Profile */}
      <div className="p-4 border-t border-slate-800">

        <div className="flex items-center gap-3 p-2">
         
            <img src={user?.avatar}className='w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white font-semibold' alt="" />


          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role}
            </p>
          </div>

          <LogOut size={18} 
          onClick={handleLogout}
          className="text-red-400 cursor-pointer  hover:text-white" />
        </div>

      </div>


    </aside>
  )
}

export default Sidebar
