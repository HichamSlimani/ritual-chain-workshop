export function truncateAddress(value?: string, head = 6, tail = 4) {
  if (!value) return "Not connected";
  if (value.length <= head + tail) return value;
  return `${value.slice(0, head)}...${value.slice(-tail)}`;
}

export function stagePercent(index: number, total: number) {
  return Math.round((index / Math.max(total - 1, 1)) * 100);
}

export function nowLabel() {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}
