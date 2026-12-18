
import {
  Building2,
  Users,
  FolderKanban,
  ArrowUpRight
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Building2,
    title: "Create Your Organisation",
    description:
      "Set up your organisation, create your workspace and bring your entire team onto one platform."
  },
  {
    number: "02",
    icon: Users,
    title: "Build Your Teams",
    description:
      "Organise employees into teams, assign managers and create a structured working environment."
  },
  {
    number: "03",
    icon: FolderKanban,
    title: "Manage Projects",
    description:
      "Create projects, assign tasks, monitor progress and keep everyone aligned with your goals."
  }
];

function HowItWorks() {
  return (
    <section className="py-24 relative">

      <div className="max-w-7xl mx-auto px-6">

        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-16">

          <span className="text-violet-400 uppercase
            tracking-widest text-sm font-semibold">
            Simple Workflow
          </span>

          <h2 className="text-3xl md:text-5xl font-bold
            tracking-tight mt-4">
            From planning to execution,
            <span className="block text-violet-400">
              everything in one place.
            </span>
          </h2>

          <p className="text-gray-400 text-lg mt-5 leading-relaxed">
            Build your organisation, connect your teams
            and manage every project from a single workspace.
          </p>

        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative bg-[#111827]
                  border border-white/10 rounded-2xl p-8
                  hover:border-violet-500/50
                  transition-all duration-300"
              >

                {/* Number and Icon */}
                <div className="flex items-center justify-between">

                  <span className="text-4xl font-bold
                    text-white/10">
                    {step.number}
                  </span>

                  <div className="w-14 h-14 flex items-center
                    justify-center rounded-xl
                    bg-violet-500/10 text-violet-400
                    group-hover:bg-violet-600
                    group-hover:text-white transition">

                    <Icon size={26} />

                  </div>

                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold mt-8">
                  {step.title}
                </h3>

                <p className="text-gray-400 mt-4 leading-relaxed">
                  {step.description}
                </p>

                {/* Bottom Icon */}
                <div className="mt-8 text-violet-400
                  flex justify-end opacity-50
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

export default HowItWorks;
