import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { Fragment, Suspense, useState, type ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Await, Link, useRouteLoaderData } from "react-router";
import { Separator } from "~/components/ui/separator";
import type { clientLoader as deskClientLoader } from "~/features/desk/routes/desk";
import { Button } from "~/components/ui/button";
import {
  ArrowRightIcon,
  BellIcon,
  MapPin,
  MoonIcon,
  MoonStar,
  MoonStarIcon,
  SunDim,
  SunDimIcon,
  SunIcon,
  SunMediumIcon,
  SunriseIcon,
  SunsetIcon,
  type LucideIcon,
} from "lucide-react";
import { getTodayPrayerTimes } from "../services/prayer-time";
import { Badge } from "~/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item";
import { ButtonGroup, ButtonGroupText } from "~/components/ui/button-group";
import { Skeleton } from "~/components/ui/skeleton";

/**
 * MyQuran returns prayer times as wall-clock times in Asia/Jakarta (WIB).
 * They are converted to the user's timezone before being displayed.
 */
const PRAYER_TIMES_TIME_ZONE = "Asia/Jakarta";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function resolveTimeZone(timeZone?: string): string {
  if (timeZone) {
    try {
      // Throws when the IANA timezone is invalid.
      new Intl.DateTimeFormat("en-US", { timeZone });
      return timeZone;
    } catch {
      // Fall back to the browser timezone below.
    }
  }

  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function useUserTimeZone(): string {
  const deskData = useRouteLoaderData<typeof deskClientLoader>(
    "features/desk/routes/desk",
  );

  return resolveTimeZone(deskData?.user?.timeZone);
}

type PrayerTimesSchedule = {
  tanggal: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

function parseScheduleDate(tanggal: string): string {
  // The API formats the date as "Selasa, 01/12/2026".
  const match = tanggal.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (!match) {
    return formatInTimeZone(new Date(), PRAYER_TIMES_TIME_ZONE, "yyyy-MM-dd");
  }

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function toInstant(date: string, time: string): Date {
  return fromZonedTime(`${date} ${time}`, PRAYER_TIMES_TIME_ZONE);
}

function formatPrayerTime(
  date: string,
  time: string,
  timeZone: string,
): string {
  return formatInTimeZone(toInstant(date, time), timeZone, "HH:mm");
}

export default function TodayPrayerTimesCard() {
  const [promise] = useState(getTodayPrayerTimes());
  const timeZone = useUserTimeZone();

  return (
    <Card className="pt-0" size="sm">
      <Suspense
        fallback={
          <TodayPrayerTimesCardContent ready={false} timeZone={timeZone}>
            <TodayPrayerTimesItemList ready={false} timeZone={timeZone} />
          </TodayPrayerTimesCardContent>
        }
      >
        <Await resolve={promise}>
          {({ city, times }) => {
            return (
              <TodayPrayerTimesCardContent
                ready={true}
                location={city}
                timeZone={timeZone}
              >
                <TodayPrayerTimesItemList
                  ready={true}
                  times={times}
                  timeZone={timeZone}
                />
              </TodayPrayerTimesCardContent>
            );
          }}
        </Await>
      </Suspense>
    </Card>
  );
}

type TodayPrayerTimesCardContent = {
  children: ReactNode;
  location?: string;
  ready: boolean;
  timeZone: string;
};

function TodayPrayerTimesCardContent({
  ready,
  location,
  timeZone,
  children,
}: TodayPrayerTimesCardContent) {
  return (
    <Fragment>
      <div className="bg-emerald-900 p-(--card-spacing) text-white">
        <div className="flex justify-between">
          <div className="flex items-center gap-1">
            <span className="text-amber-400">
              <MapPin />
            </span>
            {ready ? location : <span className="text-muted">Memuat...</span>}
          </div>
        </div>
      </div>
      <CardHeader>
        <CardTitle>JADWAL HARI INI</CardTitle>
        <CardAction>
          <Badge>
            {formatInTimeZone(new Date(), timeZone, "eee, dd MMM yyyy")}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Fragment>
  );
}

type TodayPrayerTimesItemProps = {
  Icon: LucideIcon;
  title: string;
  time?: string;
  ready: boolean;
  active?: boolean;
};

function TodayPrayerTimesItem({
  Icon,
  title,
  time,
  ready,
  active,
}: TodayPrayerTimesItemProps) {
  return (
    <Item size="sm" variant={active ? "outline" : "default"}>
      <ItemMedia>
        <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded">
          <Icon className="size-5" />
        </span>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ButtonGroup>
          <ButtonGroupText className="border-transparent bg-transparent">
            {ready ? (
              (time ?? "--:--")
            ) : (
              <Skeleton className="w-10">&nbsp;</Skeleton>
            )}
          </ButtonGroupText>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            disabled={!ready}
          >
            <BellIcon />
          </Button>
        </ButtonGroup>
      </ItemActions>
    </Item>
  );
}

function TodayPrayerTimesItemList({
  times,
  ready,
  timeZone,
}: {
  times?: PrayerTimesSchedule;
  ready: boolean;
  timeZone: string;
}) {
  const date = times ? parseScheduleDate(times.tanggal) : "";
  const time = (value?: string) =>
    value ? formatPrayerTime(date, value, timeZone) : undefined;

  return (
    <ItemGroup>
      <TodayPrayerTimesItem
        Icon={MoonStarIcon}
        title="Imsak"
        time={time(times?.imsak)}
        ready={ready}
        active={
          ready && !!times && isActivePrayerTime(date, times.imsak, times.subuh)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunriseIcon}
        title="Subuh"
        time={time(times?.subuh)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.subuh, times.terbit)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunMediumIcon}
        title="Terbit"
        time={time(times?.terbit)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.terbit, times.dhuha)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunMediumIcon}
        title="Dhuha"
        time={time(times?.dhuha)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.dhuha, times.dzuhur)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunIcon}
        title="Dzuhur"
        time={time(times?.dzuhur)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.dzuhur, times.ashar)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunDimIcon}
        title="Ashar"
        time={time(times?.ashar)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.ashar, times.maghrib)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunsetIcon}
        title="Maghrib"
        time={time(times?.maghrib)}
        ready={ready}
        active={
          ready &&
          !!times &&
          isActivePrayerTime(date, times.maghrib, times.isya)
        }
      />
      <TodayPrayerTimesItem
        Icon={MoonIcon}
        title="Isya"
        time={time(times?.isya)}
        ready={ready}
        active={
          ready && !!times && isActivePrayerTime(date, times.isya, "24:00")
        }
      />
    </ItemGroup>
  );
}

function isActivePrayerTime(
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
