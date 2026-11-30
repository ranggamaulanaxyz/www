import { MyQuranApiError } from "./exceptions";
import {
  fetchCityResponseSchema,
  fetchTodayPrayerTimesResponseSchema,
} from "./schemas";

const baseUrl = new URL("https://api.myquran.com/v3/sholat/");
function resolveUrl(
  url: string | URL,
  searchParams?: string | string[][] | Record<string, string> | URLSearchParams,
) {
  const newSearchParams = new URLSearchParams(searchParams);
  const newUrl = new URL(url, baseUrl);
  newUrl.search = newSearchParams.toString();
  return newUrl;
}

export async function fetchPrayerTimeCities(id: "all" | string) {
  const url = resolveUrl(`kabkota/${id}`);
  try {
    const response = await fetch(url);
    const responseJson: unknown = await response.json();

    if (!response.ok) {
      throw new MyQuranApiError("Failed to fetch city data", {
        status: response.status,
        statusText: response.statusText,
        data: responseJson,
      });
    }

    const parsedResponseJson = fetchCityResponseSchema.parse(responseJson);

    return parsedResponseJson.data;
  } catch (error) {
    throw new MyQuranApiError("Failed to fetch city data", {
      status: 500,
      statusText: "Server Error",
      cause: error,
    });
  }
}

export async function fetchPrayerTimes(cityId: string, period: string) {
  const url = resolveUrl(`shalat/${cityId}/${period}`);
  try {
    const response = await fetch(url);
    const responseJson = await response.json();
    if (!response.ok) {
      throw new MyQuranApiError("Failed to fetch prayer times", {
        status: response.status,
        statusText: response.statusText,
      });
    }
  } catch (error) {
    throw new MyQuranApiError("Failed to fetch prayer times.", {
      status: 500,
      statusText: "Server Error",
      cause: error,
    });
  }
}

export async function fetchTodayPrayerTimes(
  cityId: string,
  options?: { tz?: string; utc?: string },
) {
  const url = resolveUrl(`jadwal/${cityId}/today`, {
    tz: options?.tz ?? "Asia/Makassar",
    utc: options?.utc ?? "Asia/Makassar",
  });

  console.log(url);

  try {
    const response = await fetch(url);
    const responseJson = await response.json();
    if (!response.ok) {
      throw new MyQuranApiError("Failed to fetch city data.", {
        status: response.status,
        statusText: response.statusText,
        data: responseJson,
      });
    }

    const parsedResponseJson =
      fetchTodayPrayerTimesResponseSchema.parse(responseJson);
    return parsedResponseJson.data;
  } catch (error) {
    throw new MyQuranApiError("Failed to fetch city data.", {
      status: 500,
      statusText: "Server Error",
      cause: error,
    });
  }
}
