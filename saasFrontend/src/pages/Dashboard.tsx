import Sidebar from "../components/dashboard/Sidebar";
import DashboardNavbar from "../components/dashboard/DashboardNavbar";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-[#080b14] text-white flex">

      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className=" min-w-0">

        <DashboardNavbar />

        <main className="p-6">
          {children}
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;