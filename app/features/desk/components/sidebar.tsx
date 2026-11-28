import { cn } from "cn";
import { ChevronRightIcon, CommandIcon, SearchIcon } from "lucide-react";
import { Fragment, useCallback, useEffect, useState } from "react";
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
import type { Match, SidebarItem } from "../types/route";
import { Kbd } from "~/components/ui/kbd";
import type { Menu } from "../types/menu";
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
                    <CommandIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">Desk</span>
                    <span className="truncate text-xs">v1.0.0</span>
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
        {sidebarMenu.map((group, index) => (
          <SidebarGroup key={index}>
            {group.label && (
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            )}
            <SidebarMenu>
              {group.children?.map((menu, index) => {
                return <DeskSidebarMenuItem key={index} {...menu} />;
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}

function DeskSidebarMenuItem(props: Menu) {
  if (props.children?.length) {
    return <DeskSidebarMenuSubMenu {...props} />;
  }

  if (props.to) {
    return <DeskSidebarMenuLink to={props.to} {...props} />;
  }
}

function DeskSidebarMenuLink({
  to,
  Icon,
  ...props
}: Menu & { to: { pathname?: string; search?: string; hashtag?: string } }) {
  const match = useMatch(props.matchPattern || "");
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={!!match}
        render={
          <Link to={to}>
            {Icon && <Icon />}
            <span>{props.label}</span>
          </Link>
        }
      />
    </SidebarMenuItem>
  );
}

function DeskSidebarMenuSubMenu({ Icon, matchPattern, children, label }: Menu) {
  const location = useLocation();
  const isActive = useCallback(() => {
    if (isSidebarMenuActive({ matchPattern }, location.pathname)) {
      return true;
    }
    return children?.some((child) =>
      isSidebarMenuActive(child, location.pathname),
    );
  }, [matchPattern, location, children]);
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
            {children?.map((child, index) => (
              <DeskSidebarSubMenuItem key={index} {...child} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}

function DeskSidebarSubMenuItem({ to, matchPattern, Icon, label }: Menu) {
  const match = useMatch(`${matchPattern}`);
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        isActive={!!match}
        render={
          to && (
            <Link to={to}>
              {Icon && <Icon />}
              <span>{label}</span>
            </Link>
          )
        }
      >
        {!to && (
          <Fragment>
            {Icon && <Icon />}
            <span>{label}</span>
          </Fragment>
        )}
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

function isSidebarMenuActive(
  menu: Pick<Menu, "matchPattern">,
  pathname: string,
) {
  const pattern = menu.matchPattern;
  if (!pattern) return false;

  return !!matchPath(pattern, pathname);
}
