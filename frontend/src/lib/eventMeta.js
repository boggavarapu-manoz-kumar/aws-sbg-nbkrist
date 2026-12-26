export const STATUS_TABS = [
  { id: "all", label: "All Events" },
  { id: "ongoing", label: "Ongoing" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

export const CATEGORY_OPTIONS = [
  { id: "all", label: "All Topics" },
  { id: "workshop", label: "Workshop", color: "#FF7900" },
  { id: "cloud-lab", label: "Cloud Lab", color: "#69E83F" },
  { id: "hackathon", label: "Hackathon", color: "#F04491" },
  { id: "tech-talk", label: "Tech Talk", color: "#168BFF" },
  { id: "study-jam", label: "Study Jam", color: "#B64DFF" },
  { id: "community", label: "Community", color: "#FF9900" },
];

export const MODE_OPTIONS = [
  { id: "all", label: "All Formats" },
  { id: "in-person", label: "In-Person" },
  { id: "online", label: "Online" },
  { id: "hybrid", label: "Hybrid" },
];

export const CATEGORY_META = Object.fromEntries(
  CATEGORY_OPTIONS.filter((c) => c.id !== "all").map((c) => [c.id, c])
);

export const MODE_LABELS = {
  "in-person": "In-Person",
  online: "Online",
  hybrid: "Hybrid",
};

export const STATUS_META = {
  ongoing: {
    label: "LIVE NOW",
    accent: "#69E83F",
    badgeClass:
      "border-[#69E83F]/40 bg-[#69E83F]/10 text-[#69E83F]",
  },
  upcoming: {
    label: "UPCOMING",
    accent: "#FF7900",
    badgeClass:
      "border-[#FF7900]/40 bg-[#FF7900]/10 text-[#FF7900]",
  },
  past: {
    label: "COMPLETED",
    accent: "#737373",
    badgeClass:
      "border-[#353535] bg-[#181818] text-[#9a9a9a]",
  },
};

export function formatEventDateRange(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { dateLabel: "TBA", timeLabel: "" };
  }

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  const dateFmt = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeFmt = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  if (sameDay) {
    return {
      dateLabel: dateFmt.format(start),
      timeLabel: `${timeFmt.format(start)} - ${timeFmt.format(end)}`,
    };
  }

  return {
    dateLabel: `${dateFmt.format(start)} -> ${dateFmt.format(end)}`,
    timeLabel: `${timeFmt.format(start)} start`,
  };
}

export function formatRelativeSchedule(startIso, endIso, status) {
  const now = Date.now();
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();

  if (status === "ongoing") {
    const minsLeft = Math.max(1, Math.round((endMs - now) / 60000));
    if (minsLeft < 60) return `Ends in ${minsLeft}m`;
    const hrs = Math.floor(minsLeft / 60);
    const rem = minsLeft % 60;
    return rem > 0 ? `Ends in ${hrs}h ${rem}m` : `Ends in ${hrs}h`;
  }

  if (status === "upcoming") {
    const diffHours = Math.max(1, Math.round((startMs - now) / 3600000));
    if (diffHours < 24) return `Starts in ${diffHours}h`;
    const days = Math.round(diffHours / 24);
    return days === 1 ? "Tomorrow" : `In ${days} days`;
  }

  const daysAgo = Math.max(1, Math.round((now - endMs) / 86400000));
  return daysAgo === 1 ? "Ended yesterday" : `${daysAgo}d ago`;
}

export function toLocalDateTimeInput(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
