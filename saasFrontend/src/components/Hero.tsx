
import { ArrowRight, Play, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
function Hero() {
  const navigate=useNavigate();
  const handlesubmit=()=>{
    navigate("/login")
  }
  return (
    <section className="relative overflow-hidden">

      {/* Background Glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2
        w-[600px] h-[600px] bg-violet-600/20 blur-[120px]
        rounded-full pointer-events-none" />

      {/* Main Grid */}
      <div className="relative max-w-7xl mx-auto px-6 py-24
        grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* LEFT CONTENT */}
        <div>

          <div className="inline-flex items-center gap-2
            border border-violet-500/30 bg-violet-500/10
            rounded-full px-4 py-2 text-sm text-violet-300 mb-8">

            <span className="w-2 h-2 bg-violet-400 rounded-full" />
            PROJECT MANAGEMENT REDEFINED

          </div>

          <h1 className="text-5xl md:text-6xl font-bold
            tracking-tight leading-tight">

            Work smarter.

            <span className="block bg-gradient-to-r
              from-violet-400 to-fuchsia-400
              bg-clip-text text-transparent">
              Build faster.
            </span>

          </h1>

          <p className="mt-6 text-gray-400 text-lg
            leading-relaxed max-w-xl">

            Bring your team, tasks and projects together
            in one place. Plan better, collaborate faster
            and achieve more with Nexora.

          </p>

          {/* Buttons */}
          <div className="flex flex-wrap gap-4 mt-8">

            <button onClick={handlesubmit}
             className="flex items-center gap-2
              bg-violet-600 hover:bg-violet-500
              px-6 py-3 rounded-xl font-semibold transition">

              Get Started
              <ArrowRight size={18} />

            </button>

            <button className="flex items-center gap-2
              border border-white/10 hover:bg-white/5
              px-6 py-3 rounded-xl font-semibold transition">

              <Play size={17} />
              Watch Demo

            </button>

          </div>

          {/* Credit Message */}
          <div className="flex items-center gap-2 mt-8
            text-sm text-gray-500">

            <CheckCircle2 size={17} className="text-violet-400" />
            No credit card required

          </div>

        </div>
        {/* LEFT CONTENT ENDS HERE */}

        {/* RIGHT DASHBOARD PREVIEW */}
        <div className="relative">

          <div className="absolute inset-0 bg-violet-600/20
            blur-3xl rounded-full" />

          <div className="relative bg-[#111827]
            border border-white/10 rounded-2xl p-6 shadow-2xl">

            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-sm text-gray-400">
                  Workspace
                </p>

                <h2 className="text-xl font-semibold mt-1">
                  Project Overview
                </h2>
              </div>

              <span className="bg-emerald-500/10
                text-emerald-400 text-xs px-3 py-1 rounded-full">
                On Track
              </span>
            </div>

            <div className="bg-white/5 rounded-xl p-5">

              <div className="flex justify-between mb-3">
                <span className="text-gray-300 text-sm">
                  Website Redesign
                </span>

                <span className="text-violet-400 text-sm">
                  72%
                </span>
              </div>

              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-[72%]
                  bg-gradient-to-r from-violet-500
                  to-fuchsia-400 rounded-full" />
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4 mt-5">

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-gray-400 text-sm">Total Tasks</p>
                <h3 className="text-3xl font-bold mt-2">128</h3>
                <p className="text-xs text-emerald-400 mt-2">
                  +12 this week
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-gray-400 text-sm">Completed</p>
                <h3 className="text-3xl font-bold mt-2">92</h3>
                <p className="text-xs text-violet-400 mt-2">
                  72% completion
                </p>
              </div>

            </div>

            <div className="mt-5 bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-300 mb-3">
                Recent Activity
              </p>

              <p className="text-xs text-gray-500">
                UI Design completed
              </p>

              <p className="text-xs text-gray-500 mt-3">
                Backend API integration in progress
              </p>
            </div>

          </div>
        </div>
        {/* RIGHT DASHBOARD ENDS HERE */}

      </div>
    </section>
  );
}

export default Hero;
