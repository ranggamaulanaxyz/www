import { DeskTopBar } from "~/features/desk/components/bar";
import type { Handle } from "~/features/desk/types/route";
import type { Route } from "./+types/dashboard";
import TodayPrayerTimesCard from "../components/today-prayer-times-card";

export const handle = {
  breadcrumb: {
    label: "Ringkasan",
  },
} satisfies Handle<Route.ComponentProps["loaderData"]>;

export default function MuslimDashboard() {
  return (
    <div>
      <DeskTopBar />
      <div className="columns-1 p-4 lg:columns-3">
        <TodayPrayerTimesCard />
      </div>
    </div>
  );
}
