import {
  BookTextIcon,
  CalendarCheckIcon,
  ClockIcon,
  CogIcon,
  HandCoins,
  LayoutDashboardIcon,
  MoonStarIcon,
  PackageIcon,
  StarIcon,
} from "lucide-react";
import type {
  Menu,
  MenuGroup,
  MenuId,
  MenuLink,
  MenuList,
  MenuModule,
  MenuModuleList,
  MenuNode,
} from "./types/menu";

export const menuRegistry = [
  {
    id: "religion",
    type: "module",
    Icon: MoonStarIcon,
    label: "Keagamaan",
    children: [
      {
        id: "religion_main",
        Icon: StarIcon,
        label: "Keagamaan",
        type: "group",
        hideLabelFromSidebar: true,
        children: [
          {
            id: "religion_dashboard",
            type: "link",
            label: "Ringkasan",
            description: "Ringkasan jadwal shalat dan bacaan Al-Qur'an.",
            to: {
              pathname: "/desk/muslim/",
            },
            Icon: LayoutDashboardIcon,
            color: "bg-amber-600",
            matchPattern: "/desk/muslim/",
          },
          {
            id: "menu_prayer_times",
            type: "group",
            label: "Jadwal Shalat",
            description: "Jadwal shalat harian, mingguan dan bulanan.",
            Icon: ClockIcon,
            color: "bg-amber-600",
            children: [
              {
                id: "menu_prayer_today_times",
                type: "link",
                label: "Bulan Ini",
                to: {
                  pathname: "/desk/muslim/prayer/times",
                  search: "?today=true",
                },
                Icon: CalendarCheckIcon,
              },
            ],
          },
          {
            id: "alquran",
            type: "link",
            label: "Al-Qur'an",
            description: "Baca Al-Qur'an dengan terjemahan dan suara.",
            to: {
              pathname: "/muslim/prayer",
            },
            Icon: BookTextIcon,
            color: "bg-emerald-600",
          },
        ],
      },
      {
        id: "religion_settings",
        type: "group",
        label: "Pengaturan",
        description: "Pengaturan jadwal shalat.",
        children: [
          {
            id: "religion_setting_prayer_time",
            type: "link",
            label: "Pengaturan",
            to: { pathname: "/desk/settings" },
            Icon: CogIcon,
          },
        ],
        Icon: CogIcon,
        color: "bg-emerald-600",
      },
    ],
  },
  {
    id: "accounting",
    type: "module",
    label: "Akuntansi",
    Icon: HandCoins,
    children: [
      {
        id: "finance_main",
        type: "group",
        label: "Utama",
        description: "Catat pemasukan dan pengeluaran.",
        children: [
          {
            id: "finance",
            type: "link",
            label: "Keuangan",
            description: "Catat pemasukan dan pengeluaran.",
            to: {
              pathname: "/desk/accounting",
            },
            Icon: HandCoins,
            color: "bg-pink-600",
          },
          {
            id: "produk",
            type: "link",
            label: "Produk",
            description: "Tambah dan ubah informasi produk.",
            to: {
              pathname: "/desk/products",
            },
            Icon: PackageIcon,
            color: "bg-violet-600",
          },
        ],
        Icon: HandCoins,
        color: "bg-pink-600",
      },
    ],
  },
] as const satisfies MenuModuleList;

export const moduleMenuRegistry = getModuleMenuGroupList(menuRegistry);

export function getHomeMenuList(menuList: MenuList): MenuList {
  return menuList
    .filter((menu) => !menu.hideFromHome)
    .map((menu) => {
      if (menu.type === "group") {
        return {
          ...menu,
          children: getHomeMenuList(menu.children),
        };
      }
      return menu;
    });
}

export function getModuleMenuGroupList(
  menuGroupList: MenuModuleList,
): MenuModuleList {
  return menuGroupList.map((module) => {
    return {
      ...module,
      children: module.children
        .filter((group) => !group.hideFromHome)
        .map((group) => ({
          ...group,
          children: getHomeMenuList(group.children),
        })),
    };
  });
}

export function getSidebarMenuList(id: MenuId): MenuNode[] {
  const menu = findMenuById(menuRegistry, id);
  return menu ? filterSidebarMenuList([menu]) : [];
}

export function filterSidebarMenuList(
  menuList: readonly MenuLink[],
): MenuLink[];
export function filterSidebarMenuList(
  menuList: readonly MenuGroup[],
): MenuGroup[];
export function filterSidebarMenuList(menuList: readonly Menu[]): MenuList;
export function filterSidebarMenuList(
  menuList: readonly MenuModule[],
): MenuModule[];
export function filterSidebarMenuList(
  menuList: readonly MenuNode[],
): MenuNode[];
export function filterSidebarMenuList(
  menuList: readonly MenuNode[],
): MenuNode[] {
  return menuList
    .filter((menu) => !menu.hideFromSidebar)
    .map((menu) => {
      if (menu.type === "link") {
        return menu;
      }

      if (menu.type === "group") {
        return {
          ...menu,
          children: filterSidebarMenuList(menu.children),
        };
      }

      return {
        ...menu,
        children: filterSidebarMenuList(menu.children),
      };
    });
}

export function findMenuById(
  menuList: readonly MenuNode[],
  id: MenuId,
): MenuNode | undefined {
  for (const menu of menuList) {
    if (menu.id === id) {
      return menu;
    }

    if (menu.type !== "link") {
      const childMenu = findMenuById(menu.children, id);
      if (childMenu) {
        return childMenu;
      }
    }
  }
}

export function getMenuLinkList(menuList: readonly Menu[]): MenuLink[] {
  return menuList.flatMap((menu) =>
    menu.type === "link" ? [menu] : getMenuLinkList(menu.children),
  );
}
