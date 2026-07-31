"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { ZoomIn } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 ? (
        <ul className="flex gap-3 sm:flex-col">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`View image ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={cn(
                  "relative block size-20 overflow-hidden border transition-colors",
                  i === index ? "border-signal" : "border-steel hover:border-steel-bright",
                )}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative flex-1">
        <div className="relative aspect-square overflow-hidden border border-steel bg-surface">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <Image
                src={images[index]}
                alt={`${name} - view ${index + 1}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </m.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="Open full-size image"
            className="absolute bottom-3 right-3 grid size-11 place-items-center border border-steel bg-carbon/80 text-chrome backdrop-blur-sm transition-colors hover:border-signal"
          >
            <ZoomIn className="size-4" />
          </button>
        </div>
      </div>

      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="max-w-4xl border-steel bg-carbon p-2">
          <DialogTitle className="sr-only">{name} full-size image</DialogTitle>
          <div className="relative aspect-square w-full">
            <Image
              src={images[index]}
              alt={`${name} - enlarged view ${index + 1}`}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
