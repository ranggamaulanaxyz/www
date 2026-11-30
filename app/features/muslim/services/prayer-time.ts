import {
  fetchPrayerTimeCities,
  fetchTodayPrayerTimes,
} from "~/integrations/myquran/services";
import { CityNotFoundError, TodayScheduleNotFoundError } from "../execeptions";

export async function getPrayerTimesLocation(id: "all" | string = "all") {
  const data = await fetchPrayerTimeCities(id);
  return data;
}
export async function getTodayPrayerTimes(
  cityId?: string,
  options?: {
    tz?: string;
    utc?: string;
  },
) {
  if (!cityId) {
    const cities = await getPrayerTimesLocation();
    const city = cities.at(0);
    if (!city) {
      throw new CityNotFoundError("City not found.");
    }
    cityId = city.id;
  }

  const data = await fetchTodayPrayerTimes(cityId, options);
  const times = Object.values(data.jadwal).at(0);
  if (!times) {
    throw new TodayScheduleNotFoundError("Today prayer times not found");
  }
  return { city: data.kabko, times };
}
