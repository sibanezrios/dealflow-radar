type ScoreBadgeProps = {
  score: number;
  qualified: boolean;
  size?: "sm" | "lg";
};

export function ScoreBadge({ score, qualified, size = "lg" }: ScoreBadgeProps) {
  const dimension = size === "lg" ? "h-14 w-14 text-xl" : "h-10 w-10 text-sm";
  if (qualified) {
    return (
      <div
        className={`${dimension} brand-gradient flex shrink-0 items-center justify-center rounded-xl font-bold text-navy shadow-sm`}
      >
        {score}
      </div>
    );
  }
  return (
    <div
      className={`${dimension} flex shrink-0 items-center justify-center rounded-xl border border-navy-line bg-navy-soft font-bold text-white/50`}
    >
      {score}
    </div>
  );
}
