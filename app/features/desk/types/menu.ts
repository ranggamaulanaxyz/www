import type { LucideIcon } from "lucide-react";
import type { PathPattern } from "react-router";
import type { menuRegistry } from "../menu-list";

type MenuBase = {
  id: string;
  description?: string;
  Icon: LucideIcon;
  actions?: Array<Menu>;
  color?: string;
  matchPattern?: string | PathPattern<string>;
};

export type MenuLink = MenuBase & {
  label: string;
  type: "link";
  to: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
  hideFromHome?: boolean;
  hideFromSidebar?: boolean;
};

export type MenuGroup = MenuBase & {
  label?: string;
  type: "group";
  children: Array<Menu>;
  hideFromHome?: boolean;
  hideFromSidebar?: boolean;
  hideLabelFromSidebar?: boolean;
};

export type MenuModule = MenuBase & {
  label: string;
  type: "module";
  children: MenuGroupList;
  hideFromHome?: boolean;
  hideFromSidebar?: boolean;
};

export type MenuModuleList = Array<MenuModule>;

export type MenuGroupList = Array<MenuGroup>;

export type Menu = MenuLink | MenuGroup;

export type MenuNode = Menu | MenuModule;

export type MenuList = Array<Menu>;
export type MenuNodeList = Array<MenuNode>;

type MenuIdOf<T> = T extends {
  id: infer Id extends string;
  children?: infer Children;
}
  ? | Id
    | (Children extends readonly unknown[] ? MenuIdOf<Children[number]> : never)
  : never;

export type MenuId = MenuIdOf<(typeof menuRegistry)[number]>;

type MenuIdTupleOfMenu<T> = T extends {
  id: infer Id extends string;
  children?: infer Children;
}
  ? [Id, ...(Children extends readonly unknown[] ? MenuIdTuple<Children> : [])]
  : [];

type MenuIdTuple<T extends readonly unknown[]> = T extends readonly [
  infer Head,
  ...infer Tail,
]
  ? [...MenuIdTupleOfMenu<Head>, ...MenuIdTuple<Tail>]
  : [];

type DuplicateMenuIds<T extends readonly string[]> = T extends readonly [
  infer Head extends string,
  ...infer Rest extends readonly string[],
]
  ? Head extends Rest[number]
    ? Head | DuplicateMenuIds<Rest>
    : DuplicateMenuIds<Rest>
  : never;

export type UniqueMenuIds<T extends readonly unknown[]> = [
  DuplicateMenuIds<MenuIdTuple<T>>,
] extends [never]
  ? true
  : { __duplicateMenuId: DuplicateMenuIds<MenuIdTuple<T>> };

type Assert<T extends true> = T;

type _MenuIdsAreUnique = Assert<UniqueMenuIds<typeof menuRegistry>>;
