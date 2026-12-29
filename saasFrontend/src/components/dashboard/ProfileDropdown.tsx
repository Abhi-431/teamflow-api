import { useState } from "react";
import {
  UserRound,
  ChevronDown,
  Settings,
  LogOut,
  Building2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="relative">

      {/* Profile Icon */}
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 rounded-full bg-violet-600
        flex items-center justify-center overflow-hidden"
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <UserRound size={20} className="text-white" />
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-14 w-72
        bg-[#101525] border border-gray-800 rounded-xl
        shadow-2xl overflow-hidden z-50">

          {/* Cover */}
          <div
            className="h-24 bg-gradient-to-r
            from-violet-900 to-indigo-900 bg-cover bg-center"
            style={{
              backgroundImage: user.coverImage
                ? `url(${user.coverImage})`
                : undefined,
            }}
          />

          {/* User Information */}
          <div className="px-4 pb-4">

            <div className="-mt-8 mb-3">
              <div className="w-16 h-16 rounded-full
              border-4 border-[#101525] bg-violet-600
              overflow-hidden flex items-center justify-center">

                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserRound size={26} className="text-white" />
                )}

              </div>
            </div>

            <h3 className="text-white font-semibold">
              {user.name}
            </h3>

            <p className="text-sm text-gray-400">
              {user.email}
            </p>

            <div className="flex items-center gap-2 mt-3 text-sm text-gray-300">
              <Building2 size={16} className="text-violet-400" />
              {user.name ?? "Organization"}
            </div>

          </div>

          <div className="border-t border-gray-800 p-2">

            <button
              className="w-full flex items-center gap-3 p-2.5
              text-sm text-gray-300 hover:bg-gray-800 rounded-lg"
            >
              <UserRound size={17} />
              My Profile
            </button>

            <button
              className="w-full flex items-center gap-3 p-2.5
              text-sm text-gray-300 hover:bg-gray-800 rounded-lg"
            >
              <Settings size={17} />
              Settings
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-2.5
              text-sm text-red-400 hover:bg-gray-800 rounded-lg"
            >
              <LogOut size={17} />
              Logout
            </button>

          </div>
        </div>
      )}
    </div>
  );
}