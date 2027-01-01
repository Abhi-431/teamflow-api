import Sidebar from "../components/dashboard/Sidebar";
import DashboardNavbar from "../components/dashboard/DashboardNavbar";
import StatCard from "../components/dashboard/StatCard";

import {
  Users,
  UsersRound,
  FolderKanban,
  ListTodo,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { MembersListData, User } from "../types/user.types";
interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {

  return (
    <div className="h-screen w-full bg-[#080b14] text-white flex overflow-hidden">

      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Top Navbar */}
        <DashboardNavbar />

        

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto hide-scrollbar">
          {children}
        </main>
        

      </div>
    </div>
  );
};

export default DashboardLayout;