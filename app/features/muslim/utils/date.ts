import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const PRAYER_TIMES_TIME_ZONE = "Asia/Jakarta";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function parseScheduleDate(tanggal: string): string {
  // The API formats the date as "Selasa, 01/12/2026".
  const match = tanggal.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (!match) {
    return formatInTimeZone(new Date(), PRAYER_TIMES_TIME_ZONE, "yyyy-MM-dd");
  }

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

export function toInstant(date: string, time: string): Date {
  return fromZonedTime(`${date} ${time}`, PRAYER_TIMES_TIME_ZONE);
}

export function formatPrayerTime(
  date: string,
  time: string,
  timeZone: string,
): string {
  return formatInTimeZone(toInstant(date, time), timeZone, "HH:mm");
}

export function isActivePrayerTime(
  date: string,
  time: string,
  nextTime: string,
): boolean {
  const now = new Date();
  const prayerInstant = toInstant(date, time);

  let nextPrayerInstant: Date;
  if (nextTime.trim() === "24:00") {
    nextPrayerInstant = new Date(
      toInstant(date, "00:00").getTime() + DAY_IN_MS,
    );
  } else {
    nextPrayerInstant = toInstant(date, nextTime);

    if (nextPrayerInstant <= prayerInstant) {
      nextPrayerInstant = new Date(nextPrayerInstant.getTime() + DAY_IN_MS);
    }
  }

  return now >= prayerInstant && now < nextPrayerInstant;
}
