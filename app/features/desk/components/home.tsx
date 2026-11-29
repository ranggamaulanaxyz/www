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
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { getMenuLinkList, moduleMenuRegistry } from "../menu-list";
import type { Menu } from "../types/menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Fragment } from "react/jsx-runtime";

function MenuTitle({ menu }: { menu: Menu }) {
  const firstLink = getMenuLinkList([menu]).at(0);

  if (firstLink) {
    return (
      <ItemTitle>
        <Link to={firstLink.to}>{menu.label}</Link>
      </ItemTitle>
    );
  }

  return <ItemTitle>{menu.label}</ItemTitle>;
}

function MenuActionButton({ menu }: { menu: Menu }) {
  const children = menu.type === "group" ? menu.children : [];
  const hasActions = !!menu.actions?.length;
  const hasChildren = children.length > 0;

  if (!hasActions && !hasChildren && menu.type === "link") {
    return (
      <Button
        nativeButton={false}
        size="icon"
        variant="outline"
        render={
          <Link to={menu.to}>
            <ArrowRightIcon />
          </Link>
        }
      />
    );
  }

  if (hasActions || hasChildren) {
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
          <MenuDropdownGroups actions={menu.actions} children={children} />
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return null;
}

function MenuDropdownGroups({
  actions,
  children,
}: {
  actions?: Menu[];
  children?: Menu[];
}) {
  const hasActions = !!actions?.length;
  const hasChildren = !!children?.length;

  return (
    <Fragment>
      {hasActions && (
        <DropdownMenuGroup>
          {actions.map((action) => (
            <MenuDropdownItem key={action.id} menu={action} />
          ))}
        </DropdownMenuGroup>
      )}
      {hasActions && hasChildren && <DropdownMenuSeparator />}
      {hasChildren && (
        <DropdownMenuGroup>
          {children.map((child) => (
            <MenuDropdownItem key={child.id} menu={child} />
          ))}
        </DropdownMenuGroup>
      )}
    </Fragment>
  );
}

function MenuDropdownItem({ menu }: { menu: Menu }) {
  if (menu.type === "link") {
    const Icon = menu.Icon;

    return (
      <DropdownMenuItem
        render={
          <Link to={menu.to}>
            <Icon />
            <span>{menu.label}</span>
          </Link>
        }
      />
    );
  }

  const Icon = menu.Icon;
  const hasActions = !!menu.actions?.length;
  const hasChildren = menu.children.length > 0;

  if (!hasActions && !hasChildren) {
    return (
      <DropdownMenuItem disabled>
        {Icon && <Icon />}
        <span>{menu.label}</span>
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        {Icon && <Icon />}
        <span>{menu.label}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent>
          <MenuDropdownGroups actions={menu.actions} children={menu.children} />
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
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
      <main className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {moduleMenuRegistry.map((module) => {
          const ModuleIcon = module.Icon;
          return (
            <section
              key={module.id}
              className="mb-4 flex w-full break-inside-avoid flex-col gap-2"
            >
              <h2 className="flex items-center gap-2">
                {ModuleIcon && <ModuleIcon className="size-4" />}
                {module.label}
              </h2>
              {module.children.map((group) => (
                <Card key={group.id} className="pb-0" size="sm">
                  <CardHeader>
                    {group.label && <CardTitle>{group.label}</CardTitle>}
                    {group.description && (
                      <CardDescription>{group.description}</CardDescription>
                    )}
                  </CardHeader>
                  <ItemGroup className="gap-0">
                    {group.children.map((menu) => {
                      const MenuIcon = menu.Icon;
                      return (
                        <Item
                          key={menu.id}
                          className="border-x-0 border-b-0"
                          variant="outline"
                        >
                          <ItemMedia variant="icon">
                            <span
                              className={`text-background flex size-6 items-center justify-center rounded ${menu.color ?? "bg-primary"}`}
                            >
                              {MenuIcon && <MenuIcon />}
                            </span>
                          </ItemMedia>
                          <ItemContent>
                            <MenuTitle menu={menu} />
                            <ItemDescription>
                              {menu.description}
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <MenuActionButton menu={menu} />
                          </ItemActions>
                        </Item>
                      );
                    })}
                  </ItemGroup>
                </Card>
              ))}
            </section>
          );
        })}
      </main>
    </div>
  );
}
