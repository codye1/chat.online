import { isSameDay } from "./formatDay";

const DAY = 24 * 60 * 60 * 1000;

// Today: time. Last week: weekday. Older: date.
const formatPreviewTime = (value: string): string => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";

  const now = new Date();
  if (isSameDay(date, now)) {
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  if (now.getTime() - date.getTime() < 6 * DAY) {
    return date.toLocaleDateString(undefined, { weekday: "short" });
  }
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export default formatPreviewTime;
