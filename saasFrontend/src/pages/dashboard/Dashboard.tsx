import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentProject from "../../components/dashboard/RecentProject";
import RecentTasks from "../../components/dashboard/RecentTask";
import { useAuth } from "../../hooks/useAuth";
import { useOrgMembers } from "../../hooks/useOrgMembers";
import { type MembersListData } from "../../types/user.types";
// import api from "../../api/auth.api";
import { useState,useEffect } from "react";
import { type LucideIcon } from "lucide-react";
import {
  Users,
  UsersRound,
  FolderKanban,
  ListTodo,
} from "lucide-react";
import type { TeamSummary } from "../../types/team.types";
import { getTeams } from "../../api/teams.api";

const Dashboard = () => {
  const {user,logout} = useAuth()
  const {users}=useOrgMembers();
    const [members,setMembers]=useState<MembersListData|null>()
    const [teams,setTeams]=useState<TeamSummary[]>([])
  const[loading,setLoading]=useState(true)
 
 useEffect(()=>{
  let active=true;
  getTeams()
        .then((data) => {
            console.log("TEAMS RECEIVED:", data);
            setTeams(data);
        })
        .catch((error) => {
            console.error("TEAM FETCH ERROR:", error);
        })
        .finally(() => setLoading(false));
  return ()=>{
      active=false;
    } 
 },[])
 interface StatCardProps {
    title: string;
    value: number;
}

 const totalEmployees = users?.pagination?.total ?? users?.users?.length ?? 0;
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

        <StatCard title="Total Employees" value={totalEmployees} icon={Users} />

        <StatCard title="Total Teams" value={teams?.length} icon={UsersRound} />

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