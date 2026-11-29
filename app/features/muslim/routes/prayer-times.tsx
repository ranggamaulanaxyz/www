import { DeskTopBar } from "~/features/desk/components/bar";
import type { Route } from "./+types/prayer-times";
import type { Handle } from "~/features/desk/types/route";
import { getPrayerTimesLocation } from "../services/prayer-time";
import LocationCombobox from "../components/location-combobox";

export const handle = {
  breadcrumb: {
    label: "Jadwal Shalat",
  },
} satisfies Handle<Route.ComponentProps["loaderData"]>;

export async function clientLoader() {
  const locationsPromise = getPrayerTimesLocation("all");

  return { locationsPromise };
}

export default function PrayerTimes({ loaderData }: Route.ComponentProps) {
  const { locationsPromise } = loaderData;
  return (
    <div>
      <DeskTopBar>
        <LocationCombobox resolveLocations={locationsPromise} />
      </DeskTopBar>
    </div>
  );
}
