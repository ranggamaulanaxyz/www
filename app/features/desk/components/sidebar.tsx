import { cn } from "cn";
import { ChevronRightIcon, CommandIcon, SearchIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link,
  matchPath,
  useLocation,
  useMatch,
  useMatches,
} from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "~/components/ui/sidebar";
import { DeskCommand } from "./command";
import type { Match } from "../types/route";
import { Kbd } from "~/components/ui/kbd";
import type { Menu, MenuGroup, MenuLink } from "../types/menu";
import { getMenuLinkList } from "../menu-list";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";

export default function DeskSidebar() {
  const matches = useMatches() as Match<unknown>[];

  const sidebarMenuMatch = matches
    .reverse()
    .find((match) => match.handle?.sidebarMenuRegistry);

  const sidebarMenu =
    sidebarMenuMatch?.handle.sidebarMenuRegistry?.(sidebarMenuMatch) || [];

  const rootSidebarMenu = sidebarMenu.at(0);
  const HeaderIcon = rootSidebarMenu?.Icon || CommandIcon;

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link to="/desk">
                  <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded">
                    <HeaderIcon
                      className={cn("size-4", rootSidebarMenu?.color)}
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {rootSidebarMenu?.label || "Desk"}
                    </span>
                    <span className="truncate text-xs">
                      {rootSidebarMenu?.description || "V1.0.0"}
                    </span>
                  </div>
                </Link>
              }
            />
          </SidebarMenuItem>
          <DeskCommand>
            {(openCommand) => (
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <button type="button" onClick={openCommand}>
                      <SearchIcon />
                      <span>Pencarian</span>
                      <div className="ml-auto flex gap-1">
                        <Kbd>Ctrl+K</Kbd>
                      </div>
                    </button>
                  }
                />
              </SidebarMenuItem>
            )}
          </DeskCommand>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {rootSidebarMenu?.type === "module" &&
          rootSidebarMenu.children.map((group) => (
            <SidebarGroup key={group.id}>
              {group.label && !group.hideLabelFromSidebar && (
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              )}
              <SidebarMenu>
                {group.children.map((menu) => (
                  <DeskSidebarMenuItem key={menu.id} menu={menu} />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
      </SidebarContent>
    </Sidebar>
  );
}

function DeskSidebarMenuItem({ menu }: { menu: Menu }) {
  if (menu.type === "group") {
    return <DeskSidebarMenuSubMenu menu={menu} />;
  }

  return <DeskSidebarMenuLink {...menu} />;
}

function DeskSidebarMenuLink({
  to,
  Icon,
  label,
  matchPattern,
}: MenuLink) {
  const match = useMatch(matchPattern || to.pathname || "");
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={!!match}
        render={
          <Link to={to}>
            {Icon && <Icon />}
            <span>{label}</span>
          </Link>
        }
      />
    </SidebarMenuItem>
  );
}

function DeskSidebarMenuSubMenu({ menu }: { menu: MenuGroup }) {
  const { Icon, matchPattern, children, label } = menu;
  const location = useLocation();
  const links = useMemo(() => getMenuLinkList(children), [children]);
  const isActive = useCallback(
    () =>
      isSidebarMenuActive({ matchPattern }, location.pathname) ||
      links.some((link) => isSidebarMenuActive(link, location.pathname)),
    [matchPattern, location.pathname, links],
  );
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (isActive()) {
      setOpen(true);
    }
  }, [isActive]);

  return (
    <SidebarMenuItem>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton isActive={isActive()}>
              {Icon && <Icon />}
              <span className="truncate">{label}</span>
              <ChevronRightIcon
                className={cn(
                  "ml-auto transition-transform duration-200",
                  open && "rotate-90",
                )}
              />
            </SidebarMenuButton>
          }
        />
        <CollapsibleContent>
          <SidebarMenuSub>
            {links.map((child) => (
              <DeskSidebarSubMenuItem key={child.id} {...child} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}

function DeskSidebarSubMenuItem({
  to,
  matchPattern,
  Icon,
  label,
}: MenuLink) {
  const match = useMatch(matchPattern || to.pathname || "");
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        isActive={!!match}
        render={
          <Link to={to}>
            {Icon && <Icon />}
            <span>{label}</span>
          </Link>
        }
      />
    </SidebarMenuSubItem>
  );
}

function isSidebarMenuActive(
  menu: Pick<Menu, "matchPattern"> & { to?: MenuLink["to"] },
  pathname: string,
) {
  const pattern = menu.matchPattern ?? menu.to?.pathname;
  return pattern ? !!matchPath(pattern, pathname) : false;
}
