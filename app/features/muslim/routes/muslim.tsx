import { Outlet } from "react-router";
import type { Handle } from "~/features/desk/types/route";
import type { Route } from "./+types/muslim";
import { getSidebarMenuList } from "~/features/desk/menu-list";

export const handle = {
  breadcrumb: {
    label: "Muslim",
  },
  sidebarMenuRegistry: () => {
    return getSidebarMenuList("religion");
  },
} satisfies Handle<Route.ComponentProps["loaderData"]>;

export default function Muslim() {
  return <Outlet />;
}
