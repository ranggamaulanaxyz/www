import { Outlet } from "react-router";
import type { Handle } from "~/features/desk/types/route";
import type { Route } from "./+types/muslim";
import { getSidebarMenuList } from "~/features/desk/menu-list";

export const handle = {
  sidebarMenuRegistry: () => {
    return getSidebarMenuList("module_religion");
  },
} satisfies Handle<Route.ComponentProps["loaderData"]>;

export default function Muslim() {
  return <Outlet />;
}
