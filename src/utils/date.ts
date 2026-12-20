const POST_TIME_ZONE = "Asia/Shanghai";

const postDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: POST_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

export interface PostDateParts {
  year: number;
  month: number;
  day: number;
}

export function getPostDateParts(date: Date): PostDateParts {
  const parts = postDateFormatter.formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

const pad = (value: number) => String(value).padStart(2, "0");

export function formatIsoDate(date: Date): string {
  const { year, month, day } = getPostDateParts(date);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function formatShortDate(date: Date): string {
  const { month, day } = getPostDateParts(date);
  return `${month}月${day}日`;
}

export function formatLongDate(date: Date): string {
  const { year, month, day } = getPostDateParts(date);
  return `${year} 年 ${month} 月 ${day} 日`;
}

export function getPostYear(date: Date): number {
  return getPostDateParts(date).year;
}

export function getPostMonth(date: Date): number {
  return getPostDateParts(date).month;
}
