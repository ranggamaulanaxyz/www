import { formatInTimeZone } from "date-fns-tz";
import { Fragment, Suspense, useState, type ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Await } from "react-router";
import { Button } from "~/components/ui/button";
import {
  BellIcon,
  MapPin,
  MoonIcon,
  MoonStarIcon,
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
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item";
import { ButtonGroup, ButtonGroupText } from "~/components/ui/button-group";
import { Skeleton } from "~/components/ui/skeleton";
import { useUserTimeZone } from "../hooks/use-user-timezone";
import {
  formatPrayerTime,
  isActivePrayerTime,
  parseScheduleDate,
} from "../utils/date";
import type { PrayerTimes } from "../types";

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

type TodayPrayerTimesCardContentProps = {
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
}: TodayPrayerTimesCardContentProps) {
  return (
    <Fragment>
      <div className="bg-emerald-900 p-(--card-spacing) text-white">
        <div className="flex justify-between">
          <div className="flex items-center gap-1 text-base">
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
  times?: PrayerTimes;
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
