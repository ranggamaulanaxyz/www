import type { LucideIcon } from "lucide-react";
import type { PathPattern, UIMatch } from "react-router";
import type { MenuNodeList } from "./menu";

export type Breadcrumb = {
  label: string;
  to?: string;
  current?: boolean;
};

export type SidebarItem = {
  icon?: LucideIcon;
  label: string;
  pathname?: string;
  searchParams?: string;
  hashtag?: string;
  matchPattern?: string | PathPattern<string>;
  children?: SidebarItem[];
};

export type SidebarGroup = {
  label?: string;
  items: SidebarItem[];
};

export type Handle<Data> = {
  title?: string;
  breadcrumb?:
    Breadcrumb | ((match: UIMatch<Data, Handle<Data>>) => Breadcrumb);
  sidebarRegistry?: (match: UIMatch<Data, Handle<Data>>) => SidebarGroup[];
  sidebarMenuRegistry?: (match: UIMatch<Data, Handle<Data>>) => MenuNodeList;
};

export type Match<Data> = UIMatch<Data, Handle<Data>>;
