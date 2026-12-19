import React from 'react'
import {Layers, RollerCoaster} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const Navbar = () => {
  const navigate=useNavigate();
  const handleClick=()=>{
    navigate("/login");
  }
  return (
    <nav className='w-full border-b border-white/10'>
        <div className='max-w-7xl mx-auto px-6 h-20 flex justify-between items-center'>
            {/* LOGO */}
            <div className="flex items-center gap-2">
               <div className="bg-violet-600 p-2 rounded-lg">
                 <RollerCoaster size={24} />
               </div>
               <span className="text-xl font-bold tracking-wide">
                 NEXORA
               </span>

             </div>
             <div className='hidden md:flex items-center gap-8 text-sm text-gray-400'>
                <a href="#features" className='hover:text-white transition'>
                    Features
                </a>
                <a href="#Solutions" className='hover:text-white transition'>
                    Solutions
                </a>
                <a href="#Pricing" className='hover:text-white transition'>
                    Pricing
                </a>

             </div>
             <button 
             onClick={handleClick}
             className='bg-violet-600 hover:bg-violet-500 roundel-lg py-2.5 px-5 transition text-sm font-semibold'>
                Get Started
             </button>

        </div>
      
    </nav>
  )
}

export default Navbar
