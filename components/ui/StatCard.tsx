interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}

export function StatCard({ icon, label, value, sub, highlight }: StatCardProps) {
  return (
    <div className={`card text-center ${highlight ? "border-toad-700/50 bg-toad-950/30" : ""}`}>
      <p className="text-3xl mb-1">{icon}</p>
      <p className={`text-2xl font-bold ${highlight ? "text-toad-400" : "text-gray-100"}`}>
        {value}
      </p>
      <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
      {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
    </div>
  );
}
