"use client";

interface UserCardProps {
  name: string;
  avatarUrl: string;
  subtitle: string;
  time?: string;
  online?: boolean;
  selected?: boolean;
  onClick: () => void;
}

export default function UserCard({
  name,
  avatarUrl,
  subtitle,
  time,
  online = false,
  selected = false,
  onClick,
}: UserCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all ${
        selected
          ? "border border-hairline bg-canvas shadow-bubble"
          : "border border-transparent hover:bg-canvas/60"
      }`}
    >
      <div className="relative flex-shrink-0">
        <img
          src={avatarUrl}
          alt={name}
          className="h-11 w-11 rounded-full border border-hairline bg-canvas object-cover"
        />
        {online && (
          <span
            title="Online"
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          {time && <span className="flex-shrink-0 text-[11px] text-muted">{time}</span>}
        </div>
        <p className="truncate text-xs text-muted">{subtitle}</p>
      </div>
    </button>
  );
}
