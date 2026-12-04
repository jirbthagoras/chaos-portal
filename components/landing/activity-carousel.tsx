"use client";

import { useEffect, useRef, useState } from "react";
import { Badge, Button, Icon } from "@/components/ui";
import { deleteActivityAction } from "@/lib/actions/activity";

export type ActivityItem = {
  id: string;
  imageUrl: string;
  title: string;
  caption: string;
  displayDate: string;
};

export function ActivityCarousel({
  items,
  canManage,
}: {
  items: ActivityItem[];
  canManage: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const scrollByPage = (direction: 1 | -1) => {
    const node = trackRef.current;
    if (!node) return;
    const amount = node.clientWidth * 0.9 * direction;
    node.scrollBy({ left: amount, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = window.setInterval(() => {
      const node = trackRef.current;
      if (!node) return;
      const maxScroll = node.scrollWidth - node.clientWidth;
      if (node.scrollLeft >= maxScroll - 8) {
        node.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        node.scrollBy({ left: node.clientWidth * 0.9, behavior: "smooth" });
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) {
    return (
      <div className="border-2 border-dashed border-ink rounded-sm p-gutter-xl bg-surface-lowest text-center">
        <p className="font-body text-body-md text-muted">
          Belum ada dokumentasi aktivitas. {canManage ? "Unggah foto pertama di panel bawah." : ""}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-end gap-gutter-sm">
        <button
          type="button"
          aria-label="Slide sebelumnya"
          onClick={() => scrollByPage(-1)}
          className="inline-flex items-center justify-center w-11 h-11 bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-sm brutal-press"
        >
          <Icon name="arrow_back" />
        </button>
        <button
          type="button"
          aria-label="Slide berikutnya"
          onClick={() => scrollByPage(1)}
          className="inline-flex items-center justify-center w-11 h-11 bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-sm brutal-press"
        >
          <Icon name="arrow_forward" />
        </button>
      </div>

      <div
        ref={trackRef}
        className="flex gap-gutter-lg overflow-x-auto snap-x snap-mandatory scrollbar-brutal pb-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
      >
        {items.map((item, index) => (
          <article
            key={item.id}
            className="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[4/5] border-b-2 border-ink bg-surface-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3">
                <Badge tone={index % 3 === 0 ? "yellow" : index % 3 === 1 ? "cyan" : "lime"}>
                  {item.displayDate}
                </Badge>
              </span>
            </div>
            <div className="p-gutter-md flex flex-col gap-1 flex-1">
              <h3 className="font-title text-title-md text-ink">{item.title}</h3>
              <p className="font-body text-body-sm text-muted">{item.caption}</p>
            </div>
            {canManage ? (
              <form action={deleteActivityAction} className="px-gutter-md pb-gutter-md">
                <input type="hidden" name="id" value={item.id} />
                <Button type="submit" variant="coral" size="sm" className="w-full">
                  <Icon name="delete" /> Hapus
                </Button>
              </form>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
