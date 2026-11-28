import { ArrowRightIcon, EllipsisVerticalIcon } from "lucide-react";
import { Link, useLoaderData } from "react-router";
import { clientLoader } from "../routes/desk";

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item";
import { Button } from "~/components/ui/button";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { homeMenuRegistry } from "../menu-list";
import type { Menu } from "../types/menu";

function MenuTitle({ to, label }: Menu) {
  if (to) {
    return (
      <ItemTitle>
        <Link to={to}>{label}</Link>
      </ItemTitle>
    );
  }

  return <ItemTitle>{label}</ItemTitle>;
}

function MenuActionButton({ to }: Menu) {
  if (to) {
    return (
      <Button
        nativeButton={false}
        size="icon"
        variant="outline"
        render={
          <Link to={to}>
            <ArrowRightIcon />
          </Link>
        }
      />
    );
  }

  return null;
}

function MenuActions(menu: Menu) {
  const { actions } = menu;
  if (actions?.length) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button size="icon" variant="outline">
              <EllipsisVerticalIcon />
            </Button>
          }
        />
        <DropdownMenuContent>
          <DropdownMenuGroup>
            {actions.map((action) => {
              const ActionIcon = action.Icon;

              if (action.to) {
                return (
                  <DropdownMenuItem
                    key={action.label}
                    render={
                      <Link to={action.to}>
                        <ActionIcon />
                        <span>{action.label}</span>
                      </Link>
                    }
                  />
                );
              }
              return (
                <DropdownMenuItem key={action.label}>
                  {action.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return <MenuActionButton {...menu} />;
}

export default function Home() {
  const { user } = useLoaderData<typeof clientLoader>();
  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex justify-between">
        <div className="flex gap-2">
          <div>
            <Avatar size="lg">
              <AvatarFallback>
                {user?.firstName.at(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="text-base">
            <div>{user?.firstName || "Pengguna"}</div>
            <p className="text-muted-foreground text-xs">{user?.email || ""}</p>
          </div>
        </div>
      </header>
      <main className="grid gap-2">
        {homeMenuRegistry.map((group) => {
          const GroupIcon = group.Icon;
          return (
            <section key={group.label} className="grid gap-1">
              <h2 className="flex items-center gap-2">
                <GroupIcon className="size-4" />
                {group.label}
              </h2>
              <ItemGroup className="grid gap-0 md:grid-cols-3 md:gap-4">
                {group.children?.map((menu) => {
                  const MenuIcon = menu.Icon;
                  return (
                    <Item
                      key={menu.label}
                      variant="outline"
                      className="not-first:border-t-0 md:not-first:border-t"
                    >
                      <ItemMedia variant="icon">
                        <span
                          className={`text-background flex size-6 items-center justify-center rounded ${menu.color ?? "bg-primary"}`}
                        >
                          <MenuIcon />
                        </span>
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>
                          <MenuTitle {...menu} />
                        </ItemTitle>
                        <ItemDescription>{menu.description}</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <MenuActions {...menu} />
                      </ItemActions>
                    </Item>
                  );
                })}
              </ItemGroup>
            </section>
          );
        })}
      </main>
    </div>
  );
}
