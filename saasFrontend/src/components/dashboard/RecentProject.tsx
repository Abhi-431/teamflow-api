import { FolderKanban } from "lucide-react";

const projects = [
  {
    name: "Website Development",
    team: "Development Team",
    status: "In Progress",
    progress: 70,
    deadline: "25 Dec 2026",
  },
  {
    name: "Mobile App Design",
    team: "Design Team",
    status: "Completed",
    progress: 100,
    deadline: "20 Dec 2026",
  },
  {
    name: "Marketing Campaign",
    team: "Marketing Team",
    status: "Pending",
    progress: 20,
    deadline: "30 Dec 2026",
  },
];

const RecentProjects = () => {
  return (
    <div className="bg-[#0d1220] border border-slate-800 rounded-xl p-5">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <FolderKanban className="text-violet-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            Recent Projects
          </h2>
        </div>

        <button className="text-sm text-violet-400 hover:text-violet-300">
          View All
        </button>
      </div>

      {/* Projects */}
      <div className="space-y-5">
        {projects.map((project) => (
          <div key={project.name}>

            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <h3 className="text-sm font-medium text-white">
                  {project.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {project.team}
                </p>
              </div>

              <span className="text-xs text-slate-400">
                {project.status}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full"
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              {project.progress}% complete · Due {project.deadline}
            </p>

          </div>
        ))}
      </div>

    </div>
  );
};

export default RecentProjects;