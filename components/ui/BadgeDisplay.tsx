import clsx from "clsx";

interface Badge {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  tier: string;
  earned?: boolean;
  earnedAt?: Date | null;
}

interface BadgeDisplayProps {
  badge: Badge;
  size?: "sm" | "md" | "lg";
}

const TIER_STYLES = {
  bronze: "badge-bronze",
  silver: "badge-silver",
  gold: "badge-gold",
  platinum: "badge-platinum",
};

export function BadgeDisplay({ badge, size = "md" }: BadgeDisplayProps) {
  const tierStyle = TIER_STYLES[badge.tier as keyof typeof TIER_STYLES] ?? "badge-bronze";
  const locked = !badge.earned;

  return (
    <div
      className={clsx(
        "border rounded-xl flex flex-col items-center text-center transition-all",
        size === "sm" && "p-2 gap-1",
        size === "md" && "p-3 gap-1.5",
        size === "lg" && "p-4 gap-2",
        locked ? "opacity-40 grayscale bg-gray-900 border-gray-800" : tierStyle
      )}
      title={locked ? `Locked: ${badge.description}` : badge.description}
    >
      <span className={clsx(
        size === "sm" && "text-2xl",
        size === "md" && "text-3xl",
        size === "lg" && "text-4xl",
      )}>
        {locked ? "🔒" : badge.icon}
      </span>
      <div>
        <p className={clsx(
          "font-semibold",
          size === "sm" && "text-xs",
          size === "md" && "text-sm",
          size === "lg" && "text-base",
        )}>
          {badge.name}
        </p>
        {size !== "sm" && (
          <p className="text-xs opacity-70 mt-0.5">{badge.description}</p>
        )}
        {size !== "sm" && (
          <p className={clsx("text-xs mt-1 font-medium uppercase tracking-wide", {
            "text-amber-400": badge.tier === "bronze",
            "text-gray-300": badge.tier === "silver",
            "text-yellow-400": badge.tier === "gold",
            "text-teal-400": badge.tier === "platinum",
          })}>
            {badge.tier}
          </p>
        )}
      </div>
    </div>
  );
}
