import { ListTodo } from "lucide-react";

const tasks = [
  {
    title: "Create Dashboard UI",
    assignedTo: "Rahul Sharma",
    priority: "High",
    status: "In Progress",
    dueDate: "22 Dec 2026",
  },
  {
    title: "Design Login Page",
    assignedTo: "Priya Verma",
    priority: "Medium",
    status: "Pending",
    dueDate: "24 Dec 2026",
  },
  {
    title: "Fix Authentication API",
    assignedTo: "Aman Gupta",
    priority: "High",
    status: "Completed",
    dueDate: "20 Dec 2026",
  },
];

const RecentTasks = () => {
  return (
    <div className="bg-[#0d1220] border border-slate-800 rounded-xl p-5">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ListTodo size={20} className="text-violet-400" />
          <h2 className="text-lg font-semibold text-white">
            Recent Tasks
          </h2>
        </div>

        <button className="text-sm text-violet-400 hover:text-violet-300">
          View All
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task.title}
            className="flex items-center justify-between gap-4 p-3 rounded-lg bg-slate-800/40"
          >
            <div className="min-w-0">
              <h3 className="text-sm font-medium text-white truncate">
                {task.title}
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Assigned to {task.assignedTo}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Due {task.dueDate}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className={`text-xs px-2 py-1 rounded-md ${
                task.priority === "High"
                  ? "bg-red-500/10 text-red-400"
                  : "bg-yellow-500/10 text-yellow-400"
              }`}>
                {task.priority}
              </span>

              <span className="text-xs text-slate-400">
                {task.status}
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default RecentTasks;