"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { CATEGORIES, PARTS } from "@/lib/catalog";
import { money } from "@/lib/format";

export function CommandSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  // Cmd/Ctrl+K anywhere on the site.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search parts"
      description="Search by part name, brand or SKU"
    >
      <CommandInput placeholder="Search parts, brands or SKUs..." />
      <CommandList>
        {/* Never a dead end: the empty state offers a route forward. */}
        <CommandEmpty>
          <div className="px-4 py-6 text-center">
            <p className="text-sm text-chrome">No parts match that.</p>
            <p className="mt-1 text-xs text-chrome-dim">
              Try a category like &ldquo;brakes&rdquo;, a brand like &ldquo;Meridian&rdquo;, or a SKU
              prefix like &ldquo;NS-SUS&rdquo;.
            </p>
          </div>
        </CommandEmpty>

        <CommandGroup heading="Categories">
          {CATEGORIES.map((c) => (
            <CommandItem key={c.slug} value={`${c.label} ${c.blurb}`} onSelect={() => go(`/shop?category=${c.slug}`)}>
              <span className="text-chrome">{c.label}</span>
              <span className="ml-auto text-xs text-chrome-dim">{c.blurb}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Parts">
          {PARTS.map((p) => (
            <CommandItem
              key={p.id}
              value={`${p.name} ${p.brand} ${p.sku} ${p.category}`}
              onSelect={() => go(`/shop/${p.slug}`)}
            >
              <span className="truncate text-chrome">{p.name}</span>
              <span className="ml-auto shrink-0 font-mono text-xs text-chrome-dim">{money(p.price)}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
