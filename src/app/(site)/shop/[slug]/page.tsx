import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";

import { Gallery } from "@/components/product/gallery";
import { BuyBox } from "@/components/product/buy-box";
import { FitmentCheck } from "@/components/product/fitment-check";
import { ProductCard } from "@/components/shop/product-card";
import { PARTS, getPart, relatedParts, categoryLabel } from "@/lib/catalog";

export function generateStaticParams() {
  return PARTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const part = getPart(slug);
  if (!part) return { title: "Part not found" };
  return {
    title: part.name,
    description: part.blurb,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const part = getPart(slug);
  if (!part) notFound();

  const related = relatedParts(part);

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="spec flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/shop" className="transition-colors hover:text-chrome">
              Shop
            </Link>
          </li>
          <ChevronRight className="size-3" aria-hidden />
          <li>
            <Link
              href={`/shop?category=${part.category}`}
              className="transition-colors hover:text-chrome"
            >
              {categoryLabel(part.category)}
            </Link>
          </li>
          <ChevronRight className="size-3" aria-hidden />
          <li className="text-chrome">{part.sku}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Gallery images={part.images} name={part.name} />

        <div className="flex flex-col gap-7">
          <div>
            <p className="spec mb-3 text-signal-hot">{part.brand}</p>
            <h1 className="heading-tight text-3xl font-bold text-chrome sm:text-4xl">{part.name}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 text-sm text-chrome-dim">
                <Star className="size-4 fill-amber text-amber" aria-hidden />
                <span className="font-medium text-chrome">{part.rating}</span>
                <span className="sr-only">out of 5, from</span>
                <span>({part.reviews} reviews)</span>
              </span>
              <span className="spec">{part.sku}</span>
            </div>

            <p className="mt-5 text-base leading-relaxed text-chrome-dim">{part.blurb}</p>
          </div>

          <BuyBox part={part} />
          <FitmentCheck part={part} />

          <div>
            <h2 className="spec mb-3 text-chrome">Specifications</h2>
            <dl className="divide-y divide-steel border-y border-steel">
              {Object.entries(part.specs).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-6 py-3">
                  <dt className="text-sm text-chrome-dim">{key.trim()}</dt>
                  <dd className="text-right font-mono text-sm text-chrome">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <h2 className="heading-tight mb-8 text-2xl font-bold text-chrome sm:text-3xl">
            More {categoryLabel(part.category).toLowerCase()}
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((p) => (
              <li key={p.id} className="min-w-0">
                <ProductCard part={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
