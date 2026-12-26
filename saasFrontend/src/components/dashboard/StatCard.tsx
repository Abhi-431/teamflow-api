import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
}

const StatCard = ({ title, value, icon: Icon }: StatCardProps) => {
  return (
    <div className="bg-[#0d1220] border border-slate-800 rounded-xl p-5">

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {title}
        </p>

        <div className="p-2 rounded-lg bg-violet-500/10">
          <Icon size={20} className="text-violet-400" />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-white mt-4">
        {value}
      </h2>

    </div>
  );
};

export default StatCard;