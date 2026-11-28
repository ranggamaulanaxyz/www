import type { LucideIcon } from "lucide-react";
import type { PathPattern } from "react-router";
import type { menuRegistry } from "../menu-list";

export type Menu = {
  id: string;
  label: string;
  description?: string;
  Icon: LucideIcon;
  to?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
  children?: MenuList;
  actions?: MenuList;
  color?: string;
  matchPattern?: string | PathPattern<string>;
  hideFromHome?: boolean;
  hideFromSidebar?: boolean;
};

export type MenuList = Array<Menu>;

type MenuIdOf<T> = T extends {
  id: infer Id extends string;
  children?: infer Children;
}
  ? | Id
    | (Children extends readonly unknown[] ? MenuIdOf<Children[number]> : never)
  : never;

export type MenuId = MenuIdOf<(typeof menuRegistry)[number]>;
