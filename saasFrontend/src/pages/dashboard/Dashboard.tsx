import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentProject from "../../components/dashboard/RecentProject";
import RecentTasks from "../../components/dashboard/RecentTask";
import api from "../../api/auth.api";
import { useState,useEffect } from "react";
import {
  Users,
  UsersRound,
  FolderKanban,
  ListTodo,
} from "lucide-react";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}
const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const response = await api.get("/users/me");

      setUser(response.data.data);
    };

    fetchUser();
  }, []);
  return (
    <DashboardLayout>

      {/* Dashboard Heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Dashboard Overview
        </h1>

        <p className="text-slate-400 mt-2">
          Welcome ,{user?.name} to your Nexora workspace.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard title="Total Employees" value={120} icon={Users} />

        <StatCard title="Total Teams" value={8} icon={UsersRound} />

        <StatCard title="Active Projects" value={15} icon={FolderKanban} />

        <StatCard title="Pending Tasks" value={24} icon={ListTodo} />

      </div>

      <div className="mt-8">
        <RecentProject/>
      </div>
      <div className="mt-6">
        <RecentTasks/>
      </div>
      

    </DashboardLayout>
  );
};

export default Dashboard;