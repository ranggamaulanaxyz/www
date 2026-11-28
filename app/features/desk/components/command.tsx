import { Fragment, useEffect, useState, type ReactElement } from "react";
import { useNavigate } from "react-router";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import type { Menu, MenuList } from "~/features/desk/types/menu";
import { menuRegistry } from "../menu-list";

type SearchableMenuItem = {
  label: string;
  description?: string;
  Icon: Menu["Icon"];
  to: NonNullable<Menu["to"]>;
  searchValue: string;
};

type DeskCommandProps = {
  children: (openCommand: () => void) => ReactElement;
};

function getSearchableMenuItems(
  items: MenuList,
  parentLabels: string[],
): SearchableMenuItem[] {
  return items.flatMap((item) => {
    const searchableItem = item.to
      ? [
          {
            label: item.label,
            description: item.description,
            Icon: item.Icon,
            to: item.to,
            searchValue: [...parentLabels, item.label, item.description]
              .filter(Boolean)
              .join(" "),
          },
        ]
      : [];

    return [
      ...searchableItem,
      ...getSearchableMenuItems(item.children ?? [], [
        ...parentLabels,
        item.label,
      ]),
    ];
  });
}

export function DeskCommand({ children }: DeskCommandProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Fragment>
      {children(() => setOpen(true))}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Cari menu"
        description="Cari dan buka menu."
      >
        <Command>
          <CommandInput placeholder="Ketik nama menu..." />
          <CommandList>
            <CommandEmpty>Menu tidak ditemukan.</CommandEmpty>
            {menuRegistry.map((group) => {
              const items = getSearchableMenuItems(group.children, [
                group.label,
              ]);

              if (!items.length) return null;

              return (
                <CommandGroup key={group.label} heading={group.label}>
                  {items.map((item) => {
                    const Icon = item.Icon;

                    return (
                      <CommandItem
                        key={`${item.to.pathname}:${item.to.search ?? ""}:${item.label}`}
                        value={item.searchValue}
                        onSelect={() => {
                          setOpen(false);
                          navigate(item.to);
                        }}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </CommandDialog>
    </Fragment>
  );
}
