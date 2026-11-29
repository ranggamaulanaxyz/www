import { DeskTopBar } from "~/features/desk/components/bar";
import type { Handle } from "~/features/desk/types/route";
import type { Route } from "./+types/dashboard";
import TodayPrayerTimesCard from "../components/today-prayer-times-card";
import { getTodayPrayerTimes } from "../services/prayer-time";

export const handle = {
  breadcrumb: {
    label: "Ringkasan",
  },
} satisfies Handle<Route.ComponentProps["loaderData"]>;

export async function clientLoader() {
  const todayPrayerTimesPromise = getTodayPrayerTimes();

  return { todayPrayerTimesPromise };
}

export default function MuslimDashboard({ loaderData }: Route.ComponentProps) {
  const { todayPrayerTimesPromise } = loaderData;
  return (
    <div>
      <DeskTopBar />
      <div>
        <TodayPrayerTimesCard
          todayPrayerTimesPromise={todayPrayerTimesPromise}
        />
      </div>
    </div>
  );
}
