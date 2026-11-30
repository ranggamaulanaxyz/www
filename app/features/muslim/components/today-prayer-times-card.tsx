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
import { Await, Link } from "react-router";
import { Separator } from "~/components/ui/separator";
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

export default function TodayPrayerTimesCard() {
  const [promise] = useState(getTodayPrayerTimes());

  return (
    <Card className="pt-0" size="sm">
      <Suspense
        fallback={
          <TodayPrayerTimesCardContent ready={false}>
            <TodayPrayerTimesItemList ready={false} />
          </TodayPrayerTimesCardContent>
        }
      >
        <Await resolve={promise}>
          {({ city, times }) => {
            return (
              <TodayPrayerTimesCardContent ready={true} location={city}>
                <TodayPrayerTimesItemList ready={true} times={times} />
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
};

function TodayPrayerTimesCardContent({
  ready,
  location,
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
          <Badge>{new Date().toDateString()}</Badge>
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
}: {
  times?: {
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
  ready: boolean;
}) {
  const date = times?.tanggal ?? "";

  return (
    <ItemGroup>
      <TodayPrayerTimesItem
        Icon={MoonStarIcon}
        title="Imsak"
        time={times?.imsak}
        ready={ready}
        active={
          ready && !!times && isActivePrayerTime(date, times.imsak, times.subuh)
        }
      />
      <TodayPrayerTimesItem
        Icon={SunriseIcon}
        title="Subuh"
        time={times?.subuh}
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
        time={times?.terbit}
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
        time={times?.dhuha}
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
        time={times?.dzuhur}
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
        time={times?.ashar}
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
        time={times?.maghrib}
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
        time={times?.isya}
        ready={ready}
        active={
          ready && !!times && isActivePrayerTime(date, times.isya, "24:00")
        }
      />
    </ItemGroup>
  );
}

function isActivePrayerTime(
  _date: string,
  time: string,
  nextTime: string,
  options?: { timeZone?: string },
): boolean {
  const timeZone = options?.timeZone ?? "UTC";
  const now = new Date();
  const localDate = formatInTimeZone(now, timeZone, "yyyy-MM-dd");

  const prayerTime = fromZonedTime(`${localDate} ${time}`, timeZone);

  let nextPrayerTime: Date;
  if (nextTime.trim() === "24:00") {
    nextPrayerTime = fromZonedTime(`${localDate} 00:00`, timeZone);
    nextPrayerTime = new Date(nextPrayerTime.getTime() + 24 * 60 * 60 * 1000);
  } else {
    nextPrayerTime = fromZonedTime(`${localDate} ${nextTime}`, timeZone);

    if (nextPrayerTime <= prayerTime) {
      nextPrayerTime = new Date(nextPrayerTime.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  console.log(now);
  console.log(prayerTime);
  console.log(nextPrayerTime);
  console.log(now >= prayerTime && now < nextPrayerTime);

  return now >= prayerTime && now < nextPrayerTime;
}
