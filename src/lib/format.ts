export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function money(amount: number | null | undefined, currency: string): string {
  return `${currency} ${Math.round(amount || 0).toLocaleString()}`;
}

const DAY = 86400000;

/** "just now", "5 min ago", "3 h ago", "yesterday", "12 days ago", or a date. */
export function timeAgo(value: string | number | Date | null | undefined, now = Date.now()): string {
  if (!value) return "Never";
  const t = new Date(value).getTime();
  const diff = now - t;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < DAY) return `${Math.floor(diff / 3600000)} h ago`;
  const days = Math.floor(diff / DAY);
  if (days === 1) return "yesterday";
  if (days < 45) return `${days} days ago`;
  return shortDate(value);
}

/** "Due in 5 days", "Due today", "3 days overdue". */
export function dueLabel(value: string | Date, now = Date.now()): { text: string; overdue: boolean; soon: boolean } {
  const days = Math.round((new Date(value).getTime() - now) / DAY);
  if (days < 0) return { text: `${-days} day${days === -1 ? "" : "s"} overdue`, overdue: true, soon: false };
  if (days === 0) return { text: "Due today", overdue: false, soon: true };
  return { text: `Due in ${days} day${days === 1 ? "" : "s"}`, overdue: false, soon: days <= 7 };
}

export function shortDate(value: string | number | Date): string {
  const d = new Date(value);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function levelLabel(level: number): string {
  return `Level ${String(level).padStart(2, "0")}`;
}
