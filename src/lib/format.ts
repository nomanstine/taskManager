import { locale, t, tn } from "./i18n";

const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
const time = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });

export const formatDay = (date: string) => day.format(new Date(`${date}T00:00`));
export const formatTime = (iso: string) => time.format(new Date(iso));
export const formatLongDay = (iso: string) => longDay.format(new Date(iso));

export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60e3).toISOString().slice(0, 10);
}

export const daysLabel = (days: number) => (days ? tn("settings.days", days) : t("settings.never"));
