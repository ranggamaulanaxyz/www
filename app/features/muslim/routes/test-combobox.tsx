import type { PrayerLocation } from "~/integrations/myquran/schemas";
import LocationCombobox from "../components/location-combobox";

const locations: Array<PrayerLocation> = Array.from(
  { length: 517 },
  (_, index) => ({
    id: String(index + 1),
    lokasi: `KOTA TEST ${String(index + 1).padStart(3, "0")}`,
  }),
);

const locationsPromise = Promise.resolve(locations);

export default function TestCombobox() {
  return (
    <div style={{ padding: 40 }}>
      <LocationCombobox resolveLocations={locationsPromise} />
    </div>
  );
}
