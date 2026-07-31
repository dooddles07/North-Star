import { PARTS, type Part } from "./catalog";

export type OrderStatus = "delivered" | "in-transit" | "processing";

export type OrderLine = { name: string; sku: string; image: string; qty: number };

export type Order = {
  id: string;
  placed: string;
  status: OrderStatus;
  total: number;
  vehicle: string;
  lines: OrderLine[];
};

function bySlug(slug: string): Part {
  const part = PARTS.find((p) => p.slug === slug);
  if (!part) throw new Error(`Unknown part slug in demo orders: ${slug}`);
  return part;
}

function line(slug: string, qty = 1): OrderLine {
  const part = bySlug(slug);
  return { name: part.name, sku: part.sku, image: part.images[0], qty };
}

/** Seeded order history so the account page has something to render. */
export const DEMO_ORDERS: Order[] = [
  {
    id: "NS-48210",
    placed: "2026-07-14",
    status: "in-transit",
    total: 3239,
    vehicle: "2022 Subaru WRX",
    lines: [line("trackline-2way-coilovers"), line("billet-oil-catch-can")],
  },
  {
    id: "NS-47066",
    placed: "2026-05-02",
    status: "delivered",
    total: 1538,
    vehicle: "2022 Subaru WRX",
    lines: [line("apex-two-piece-front-rotors-355"), line("carbon-ceramic-pad-set-endurance")],
  },
  {
    id: "NS-45912",
    placed: "2026-02-19",
    status: "delivered",
    total: 549,
    vehicle: "2022 Subaru WRX",
    lines: [line("cold-air-intake-stage-2")],
  },
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  delivered: "Delivered",
  "in-transit": "In transit",
  processing: "Processing",
};
