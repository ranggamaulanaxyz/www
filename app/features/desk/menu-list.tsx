import {
  BookTextIcon,
  CalendarCheckIcon,
  ClockIcon,
  HandCoins,
  LayoutDashboardIcon,
  MoonStarIcon,
  PackageIcon,
} from "lucide-react";
import type { Menu, MenuId, MenuList } from "./types/menu";

export const menuRegistry = [
  {
    id: "module_religion",
    Icon: MoonStarIcon,
    label: "Keagamaan",
    children: [
      {
        id: "menu_religion_dashboard",
        label: "Beranda",
        description: "Jadwal shalat harian, mingguan dan bulanan.",
        to: {
          pathname: "/desk/muslim/",
        },
        Icon: LayoutDashboardIcon,
        color: "bg-amber-600",
        matchPattern: "/desk/muslim/",
        hideFromHome: true,
      },
      {
        id: "menu_prayer_times",
        label: "Jadwal Shalat",
        description: "Jadwal shalat harian, mingguan dan bulanan.",
        to: {
          pathname: "/desk/muslim/prayer/times",
        },
        Icon: ClockIcon,
        color: "bg-amber-600",
        children: [
          {
            id: "menu_prayer_today_times",
            label: "Jadwal Hari Ini",
            to: {
              pathname: "/desk/prayer",
              search: "?today=true",
            },
            Icon: CalendarCheckIcon,
          },
        ],
      },
      {
        id: "menu_alquran",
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
    id: "menu_finance_root",
    label: "Keuangan",
    Icon: HandCoins,
    children: [
      {
        id: "menu_finance",
        label: "Keuangan",
        description: "Catat pemasukan dan pengeluaran.",
        to: {
          pathname: "/desk/accounting",
        },
        Icon: HandCoins,
        color: "bg-pink-600",
      },
      {
        id: "menu_produk",
        label: "Produk",
        description: "Tambah dan ubah informasi produk.",
        to: {
          pathname: "/desk/products",
        },
        Icon: PackageIcon,
        color: "bg-violet-600",
      },
    ],
  },
] as const satisfies MenuList;

export const homeMenuRegistry = getHomeMenuList(menuRegistry);

export function getHomeMenuList(menus: MenuList): MenuList {
  return menus
    .filter((menu) => !menu.hideFromHome)
    .map((menu) => ({
      ...menu,
      children: menu.children && getHomeMenuList(menu.children),
    }));
}

export function getSidebarMenuList(id: MenuId): MenuList {
  const menu = findMenuById(menuRegistry, id);
  return menu ? filterSidebarMenuList([menu]) : [];
}

export function filterSidebarMenuList(menuList: readonly Menu[]): MenuList {
  return menuList
    .filter((menu) => !menu.hideFromSidebar)
    .map((menu) => ({
      ...menu,
      children: menu.children && filterSidebarMenuList(menu.children),
    }));
}

export function findMenuById(
  menuList: readonly Menu[],
  id: MenuId,
): Menu | undefined {
  for (const menu of menuList) {
    if (menu.id === id) {
      return menu;
    }

    const childMenu = menu.children && findMenuById(menu.children, id);
    if (childMenu) {
      return childMenu;
    }
  }
}
