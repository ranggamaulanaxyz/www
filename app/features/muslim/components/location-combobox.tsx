import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { PrayerLocation } from "~/integrations/myquran/schemas";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "~/components/ui/combobox";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";

type LocationComboboxProps = {
  resolveLocations: Promise<Array<PrayerLocation>>;
};

export default function LocationCombobox({
  resolveLocations,
}: LocationComboboxProps) {
  const virtualizerRef = useRef<Virtualizer | null>(null);
  const [locations, setLocations] = useState<Array<PrayerLocation>>([]);

  useEffect(() => {
    resolveLocations
      .then((result) => {
        setLocations(result);
      })
      .catch((error) => {
        console.error("Failed to resolve prayer locations: ", error);
      });
  }, [resolveLocations]);

  return (
    <Combobox
      virtualized
      items={locations}
      itemToStringLabel={(location: PrayerLocation) => location.lokasi}
      onItemHighlighted={(location, { reason, index }) => {
        const virtualizer = virtualizerRef.current;

        if (!location || !virtualizer) {
          return;
        }

        const isStart = index === 0;
        const isEnd = index === virtualizer.options.count - 1;
        const shouldScroll =
          reason === "none" || (reason === "keyboard" && (isStart || isEnd));

        if (shouldScroll) {
          queueMicrotask(() => {
            virtualizer.scrollToIndex(index, {
              align: isStart ? "start" : isEnd ? "end" : "auto",
            });
          });
        }
      }}
    >
      <ComboboxInput placeholder="Pilih kota" />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada data.</ComboboxEmpty>
        <ComboboxList style={{ maxHeight: "none", overflow: "visible" }}>
          <VirtualizedList virtualizerRef={virtualizerRef} />
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function VirtualizedList({
  virtualizerRef,
}: {
  virtualizerRef: RefObject<Virtualizer | null>;
}) {
  const filteredItems = ComboboxPrimitive.useFilteredItems<PrayerLocation>();
  const scrollElementRef = useRef<HTMLDivElement | null>(null);

  const virtualizer = useVirtualizer({
    count: filteredItems.length,
    getScrollElement: () => scrollElementRef.current,
    estimateSize: () => 32,
    overscan: 20,
    paddingStart: 4,
    paddingEnd: 4,
    scrollPaddingEnd: 4,
    scrollPaddingStart: 4,
  });

  useImperativeHandle(virtualizerRef, () => virtualizer);

  // The scroll element lives inside this component, so its ref is attached
  // before the virtualizer's layout effect runs on mount. Without this the
  // virtualizer would see a null scroll element on the first open and render
  // no items until something else triggers a re-render.
  const setScrollElement = useCallback(
    (element: HTMLDivElement | null) => {
      scrollElementRef.current = element;
      if (element) {
        virtualizer.measure();
      }
    },
    [virtualizer],
  );

  const totalSize = virtualizer.getTotalSize();

  if (!filteredItems.length) {
    return null;
  }

  return (
    <div
      ref={setScrollElement}
      className="no-scrollbar max-h-[min(calc(--spacing(72)-(--spacing(9))),calc(var(--available-height)-(--spacing(9))))] overflow-y-auto overscroll-contain"
    >
      <div
        style={{
          height: totalSize,
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const location = filteredItems[virtualItem.index];
          if (!location) {
            return null;
          }

          return (
            <ComboboxItem
              key={virtualItem.key}
              index={virtualItem.index}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              value={location}
              aria-setsize={filteredItems.length}
              aria-posinset={virtualItem.index + 1}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: virtualItem.size,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              {location.lokasi}
            </ComboboxItem>
          );
        })}
      </div>
    </div>
  );
}

type Virtualizer = ReturnType<typeof useVirtualizer<HTMLDivElement, Element>>;
