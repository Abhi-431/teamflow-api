
import {
  Building2,
  Users,
  FolderKanban,
  ListTodo,
  UserRoundCog,
  ArrowUpRight
} from "lucide-react";

const features = [
  {
    icon: Building2,
    title: "Organisation Management",
    description:
      "Create and manage your organisation with a centralised workspace for your business."
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Organise your employees into teams and manage team members efficiently."
  },
  {
    icon: FolderKanban,
    title: "Project Management",
    description:
      "Create projects, organise your work and keep your team aligned with project goals."
  },
  {
    icon: ListTodo,
    title: "Task Management",
    description:
      "Manage project tasks, organise assignments and keep track of your work."
  },
  {
    icon: UserRoundCog,
    title: "User Management",
    description:
      "Manage organisation users and maintain an organised working environment."
  }
];

function Features() {
  return (
    <section id="features" className="py-24">

      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">

          <span className="text-violet-400 text-sm
            font-semibold tracking-widest uppercase">
            Powerful Features
          </span>

          <h2 className="text-3xl md:text-5xl
            font-bold tracking-tight mt-4">
            Everything your organisation
            <span className="block text-violet-400">
              needs to work better.
            </span>
          </h2>

          <p className="text-gray-400 text-lg
            leading-relaxed mt-5">
            Manage your organisation, teams, projects
            and tasks from one centralised platform.
          </p>

        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2
          lg:grid-cols-3 gap-6">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group bg-[#111827]
                  border border-white/10 rounded-2xl p-8
                  hover:border-violet-500/50
                  hover:-translate-y-2
                  transition-all duration-300"
              >

                {/* Icon */}
                <div className="w-14 h-14 rounded-xl
                  bg-violet-500/10 text-violet-400
                  flex items-center justify-center
                  group-hover:bg-violet-600
                  group-hover:text-white transition">

                  <Icon size={26} />

                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold mt-6">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-400 mt-3
                  leading-relaxed">
                  {feature.description}
                </p>

                {/* Decorative arrow */}
                <div className="flex justify-end mt-6
                  text-violet-400 opacity-50
                  group-hover:opacity-100 transition">
                  <ArrowUpRight size={20} />
                </div>

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}

export default Features;
