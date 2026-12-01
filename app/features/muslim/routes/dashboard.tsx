import { DeskTopBar } from "~/features/desk/components/bar";
import TodayPrayerTimesCard from "../components/today-prayer-times-card";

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
