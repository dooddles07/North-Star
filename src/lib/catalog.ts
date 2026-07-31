import type { FitmentRef } from "./vehicles";
import { photo, type PhotoKey } from "./images";

export const CATEGORIES = [
  { slug: "brakes", label: "Brakes", blurb: "Rotors, pads, calipers, lines", photo: "porsche911" },
  { slug: "suspension", label: "Suspension", blurb: "Coilovers, bushings, sway bars", photo: "coiloverRack" },
  { slug: "engine", label: "Engine", blurb: "Intake, cooling, internals", photo: "engineBay" },
  { slug: "wheels", label: "Wheels", blurb: "Forged, flow-formed, spacers", photo: "m4Yellow" },
  { slug: "exhaust", label: "Exhaust", blurb: "Headers, cat-back, downpipes", photo: "supercarRear" },
  { slug: "electrical", label: "Electrical", blurb: "Ignition, sensors, lighting", photo: "solder" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
export type Badge = "new" | "oem" | "track" | "bestseller";

export type Part = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  stock: number;
  images: string[];
  blurb: string;
  specs: Record<string, string>;
  fits: FitmentRef[];
  badges?: Badge[];
};

const CATEGORY_LABEL: Record<CategorySlug, string> = {
  brakes: "Brakes",
  suspension: "Suspension",
  engine: "Engine",
  wheels: "Wheels",
  exhaust: "Exhaust",
  electrical: "Electrical",
};

export function categoryLabel(slug: CategorySlug): string {
  return CATEGORY_LABEL[slug];
}

type Seed = Omit<Part, "id" | "images"> & { photos: PhotoKey[] };

const SEEDS: Seed[] = [
  {
    slug: "apex-two-piece-front-rotors-355",
    sku: "NS-BRK-3550",
    name: "Apex Two-Piece Front Rotors 355mm",
    brand: "Northbound",
    category: "brakes",
    price: 1189,
    compareAt: 1340,
    rating: 4.8,
    reviews: 214,
    stock: 12,
    blurb:
      "Floating two-piece rotors with a 6061 alloy hat and directional curved vanes. Sheds heat fast enough to survive a full track session without pad knock-back.",
    specs: {
      Diameter: "355 mm",
      Thickness: "32 mm",
      Construction: "Two-piece floating",
      "Vane type": "Directional curved, 48-vane",
      "Hat material": "6061-T6 aluminium",
      "Weight saving": "3.1 kg per axle",
    },
    fits: [
      { make: "Subaru", model: "WRX STI", years: [2015, 2021] },
      { make: "BMW", model: "M3", years: [2015, 2026] },
      { make: "Ford", model: "Mustang", years: [2015, 2026] },
    ],
    badges: ["track", "bestseller"],
    photos: ["porsche911", "m3Grey", "handsPart"],
  },
  {
    slug: "carbon-ceramic-pad-set-endurance",
    sku: "NS-BRK-2210",
    name: "Endurance Carbon-Ceramic Pad Set",
    brand: "Northbound",
    category: "brakes",
    price: 349,
    rating: 4.7,
    reviews: 486,
    stock: 41,
    blurb:
      "Consistent mu from cold to 650 C. Low-dust compound that will not glaze your wheel faces on a street commute.",
    specs: {
      Compound: "Carbon-ceramic",
      "Operating range": "0-650 C",
      "Friction coefficient": "0.42 mu",
      "Dust rating": "Low",
      Position: "Front axle",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
    ],
    badges: ["bestseller"],
    photos: ["mustangFront", "camaroBlue"],
  },
  {
    slug: "six-piston-monobloc-caliper-kit",
    sku: "NS-BRK-6100",
    name: "Six-Piston Monobloc Caliper Kit",
    brand: "Meridian",
    category: "brakes",
    price: 2450,
    rating: 4.9,
    reviews: 97,
    stock: 5,
    blurb:
      "Forged monobloc body, staggered piston sizing for even pad wear, and stainless lines in the box. The single biggest change you can make to pedal feel.",
    specs: {
      Pistons: "6 (30/34/38 mm staggered)",
      Body: "Forged monobloc 6061",
      Finish: "Anodised black or signal red",
      Includes: "Lines, brackets, hardware",
      "Wheel clearance": "18 in minimum",
    },
    fits: [
      { make: "BMW", model: "M3", years: [2015, 2026] },
      { make: "BMW", model: "M2", years: [2016, 2026] },
      { make: "Toyota", model: "Supra", years: [2020, 2026] },
    ],
    badges: ["track"],
    photos: ["m3Grey", "porsche911", "handsWrench"],
  },
  {
    slug: "stainless-brake-line-set",
    sku: "NS-BRK-0440",
    name: "PTFE Stainless Brake Line Set",
    brand: "Northbound",
    category: "brakes",
    price: 179,
    rating: 4.6,
    reviews: 331,
    stock: 88,
    blurb: "DOT-compliant PTFE core in a stainless braid. Kills the sponginess that rubber lines develop after a few summers.",
    specs: {
      Core: "PTFE",
      Sheath: "Stainless braid + clear PVC",
      Certification: "DOT FMVSS 106",
      "Lines included": "4",
    },
    fits: [
      { make: "Mazda", model: "MX-5 Miata", years: [2016, 2026] },
      { make: "Subaru", model: "BRZ", years: [2013, 2026] },
      { make: "Toyota", model: "GR86", years: [2022, 2026] },
    ],
    photos: ["handsPart", "engineWork"],
  },

  {
    slug: "trackline-2way-coilovers",
    sku: "NS-SUS-2200",
    name: "Trackline 2-Way Coilovers",
    brand: "Meridian",
    category: "suspension",
    price: 2890,
    compareAt: 3190,
    rating: 4.9,
    reviews: 158,
    stock: 7,
    blurb:
      "Independently adjustable bump and rebound, 32 clicks each. Monotube bodies with a remote reservoir so damping does not fade as the oil heats.",
    specs: {
      Adjustment: "2-way, 32 clicks",
      Body: "Monotube, remote reservoir",
      "Spring rate F/R": "10 kg/mm / 8 kg/mm",
      "Ride height": "-15 to -60 mm",
      Warranty: "3 years",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
      { make: "Ford", model: "Focus RS", years: [2016, 2018] },
    ],
    badges: ["track", "bestseller"],
    photos: ["coiloverRack", "bodyInWhite", "handsWrench"],
  },
  {
    slug: "street-comfort-coilovers",
    sku: "NS-SUS-1100",
    name: "Street Comfort Coilovers",
    brand: "Northbound",
    category: "suspension",
    price: 1290,
    rating: 4.5,
    reviews: 402,
    stock: 23,
    blurb: "Progressive springs and a softer valving curve. Drops the car without turning speed bumps into an event.",
    specs: {
      Adjustment: "Height + 16-click rebound",
      "Spring type": "Progressive",
      "Ride height": "-10 to -45 mm",
      "Daily rating": "Excellent",
    },
    fits: [
      { make: "Volkswagen", model: "Golf GTI", years: [2015, 2026] },
      { make: "Honda", model: "Civic", years: [2016, 2026] },
      { make: "Mazda", model: "Mazda3", years: [2019, 2026] },
    ],
    photos: ["coiloverRack", "robotLine"],
  },
  {
    slug: "adjustable-rear-sway-bar-24mm",
    sku: "NS-SUS-0240",
    name: "Adjustable Rear Sway Bar 24mm",
    brand: "Northbound",
    category: "suspension",
    price: 389,
    rating: 4.7,
    reviews: 276,
    stock: 34,
    blurb: "Three-position solid bar. Dials out understeer on turn-in without upsetting the car mid-corner.",
    specs: {
      Diameter: "24 mm solid",
      Positions: "3",
      Material: "4140 chromoly",
      Finish: "Powder-coated signal red",
      Includes: "Polyurethane bushings",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Subaru", model: "BRZ", years: [2013, 2026] },
      { make: "Toyota", model: "GR86", years: [2022, 2026] },
    ],
    photos: ["handsWrench", "coiloverRack"],
  },
  {
    slug: "spherical-front-control-arms",
    sku: "NS-SUS-0710",
    name: "Spherical Front Control Arms",
    brand: "Meridian",
    category: "suspension",
    price: 940,
    rating: 4.6,
    reviews: 63,
    stock: 9,
    blurb: "Replaces compliant rubber with spherical bearings and adds camber adjustment. Steering response becomes immediate.",
    specs: {
      Bearing: "Spherical, rebuildable",
      "Camber range": "+/- 2.0 deg",
      Material: "Billet 6061",
      "NVH note": "Increased road noise",
    },
    fits: [
      { make: "BMW", model: "M3", years: [2015, 2026] },
      { make: "BMW", model: "330i", years: [2019, 2026] },
    ],
    badges: ["track"],
    photos: ["bodyInWhite", "handsPart"],
  },

  {
    slug: "cold-air-intake-stage-2",
    sku: "NS-ENG-3300",
    name: "Stage 2 Cold Air Intake",
    brand: "Northbound",
    category: "engine",
    price: 549,
    compareAt: 629,
    rating: 4.8,
    reviews: 512,
    stock: 46,
    blurb:
      "Mandrel-bent aluminium tube, heat-shielded airbox and a dry pleated filter. Measured +14 whp on the same day, same dyno, same fuel.",
    specs: {
      Tube: "Mandrel-bent 3 in aluminium",
      Filter: "Dry synthetic, 8-layer",
      "Service interval": "24,000 km",
      "Gain (measured)": "+14 whp / +18 Nm",
      "Tune required": "No",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
    ],
    badges: ["bestseller"],
    photos: ["engineBay", "engineOpenHood", "engineWork"],
  },
  {
    slug: "bar-and-plate-intercooler",
    sku: "NS-ENG-4400",
    name: "Bar-and-Plate Front Mount Intercooler",
    brand: "Meridian",
    category: "engine",
    price: 1150,
    rating: 4.9,
    reviews: 189,
    stock: 14,
    blurb:
      "Cast end tanks and a bar-and-plate core that holds intake temps flat through repeated pulls. Bolts to factory crash-bar points.",
    specs: {
      Core: "Bar-and-plate, 600 x 300 x 76 mm",
      "End tanks": "Cast aluminium",
      "IAT drop": "-22 C sustained",
      "Pressure drop": "0.7 psi",
      Mounting: "OEM crash-bar points",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Ford", model: "Focus RS", years: [2016, 2018] },
      { make: "Toyota", model: "GR Corolla", years: [2023, 2026] },
    ],
    badges: ["track"],
    photos: ["engineOpenHood", "engineBay", "robotLine"],
  },
  {
    slug: "forged-piston-set-86mm",
    sku: "NS-ENG-8600",
    name: "Forged Piston Set 86mm",
    brand: "Meridian",
    category: "engine",
    price: 1690,
    rating: 4.9,
    reviews: 44,
    stock: 3,
    blurb: "2618 forged slugs with a hard-anodised crown and lateral gas ports. Built for boost, not for quiet idle.",
    specs: {
      Alloy: "2618-T61 forged",
      Bore: "86.0 mm",
      "Compression ratio": "9.5:1",
      Coating: "Hard-anodised crown, moly skirt",
      "Wrist pin": "DLC-coated tool steel",
    },
    fits: [
      { make: "Subaru", model: "WRX STI", years: [2015, 2021] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
    ],
    badges: ["track"],
    photos: ["engineWork", "engineMechanic", "handsPart"],
  },
  {
    slug: "high-flow-oil-cooler-kit",
    sku: "NS-ENG-1900",
    name: "High-Flow Oil Cooler Kit",
    brand: "Northbound",
    category: "engine",
    price: 720,
    rating: 4.6,
    reviews: 121,
    stock: 18,
    blurb: "25-row core with a thermostatic sandwich plate, so oil only routes through the cooler once it is actually hot.",
    specs: {
      Rows: "25",
      Thermostat: "Opens at 82 C",
      Lines: "AN-10 stainless",
      "Temp drop": "-18 C under sustained load",
    },
    fits: [
      { make: "Toyota", model: "Supra", years: [2020, 2026] },
      { make: "Nissan", model: "370Z", years: [2009, 2020] },
      { make: "Ford", model: "Mustang", years: [2015, 2026] },
    ],
    photos: ["engineMechanic", "engineGarage"],
  },
  {
    slug: "billet-oil-catch-can",
    sku: "NS-ENG-0210",
    name: "Billet Oil Catch Can",
    brand: "Northbound",
    category: "engine",
    price: 249,
    rating: 4.5,
    reviews: 358,
    stock: 62,
    blurb: "Baffled billet can with a bronze coalescing filter. Keeps oil vapour out of the intake tract on direct-injection engines.",
    specs: {
      Capacity: "300 ml",
      Media: "Bronze coalescing filter",
      Body: "Billet 6061, anodised",
      Drain: "Quarter-turn petcock",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Volkswagen", model: "Golf GTI", years: [2015, 2026] },
      { make: "Toyota", model: "GR86", years: [2022, 2026] },
    ],
    badges: ["new"],
    photos: ["handsPart", "engineBay"],
  },
  {
    slug: "silicone-charge-pipe-kit",
    sku: "NS-ENG-5500",
    name: "Silicone Charge Pipe Kit",
    brand: "Northbound",
    category: "engine",
    price: 430,
    rating: 4.4,
    reviews: 96,
    stock: 27,
    blurb: "Four-ply silicone with alloy couplers, rated well past what any stock turbo will ever ask of it.",
    specs: {
      Construction: "4-ply silicone",
      "Burst pressure": "75 psi",
      Couplers: "T-bolt stainless",
      "Temp range": "-50 to 180 C",
    },
    fits: [
      { make: "BMW", model: "M2", years: [2016, 2026] },
      { make: "BMW", model: "330i", years: [2019, 2026] },
      { make: "Toyota", model: "Supra", years: [2020, 2026] },
    ],
    photos: ["engineGarage", "engineOpenHood"],
  },

  {
    slug: "polaris-forged-wheel-19",
    sku: "NS-WHL-1900",
    name: "Polaris Forged Wheel 19x9.5",
    brand: "North Star",
    category: "wheels",
    price: 810,
    rating: 4.9,
    reviews: 233,
    stock: 32,
    blurb:
      "Single-piece forged from a 6061 billet. 8.4 kg a corner - roughly 3 kg less unsprung mass than the cast wheel it replaces.",
    specs: {
      Size: "19 x 9.5 in",
      Offset: "ET35",
      Weight: "8.4 kg",
      Construction: "Monoblock forged 6061",
      Finish: "Satin graphite / gloss black",
      "Load rating": "690 kg",
    },
    fits: [
      { make: "BMW", model: "M3", years: [2015, 2026] },
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
    ],
    badges: ["bestseller", "new"],
    photos: ["m4Yellow", "m3Grey", "amgYellow"],
  },
  {
    slug: "vega-flow-formed-wheel-18",
    sku: "NS-WHL-1800",
    name: "Vega Flow-Formed Wheel 18x8.5",
    brand: "North Star",
    category: "wheels",
    price: 395,
    compareAt: 449,
    rating: 4.7,
    reviews: 517,
    stock: 74,
    blurb: "Flow-formed barrel gets most of the strength of a forged wheel at half the money. The sensible daily choice.",
    specs: {
      Size: "18 x 8.5 in",
      Offset: "ET42",
      Weight: "9.8 kg",
      Construction: "Flow-formed",
      Finish: "Matte bronze / satin black",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Mazda", model: "Mazda3", years: [2019, 2026] },
      { make: "Honda", model: "Civic", years: [2016, 2026] },
    ],
    badges: ["bestseller"],
    photos: ["m2Blue", "camaroBlue", "bmw7"],
  },
  {
    slug: "forged-hub-centric-spacers",
    sku: "NS-WHL-0150",
    name: "Forged Hub-Centric Spacers 15mm",
    brand: "Northbound",
    category: "wheels",
    price: 189,
    rating: 4.6,
    reviews: 289,
    stock: 91,
    blurb: "Hub-centric, forged, and supplied with extended studs. Fills the arch without loading the wheel bearing off-axis.",
    specs: {
      Thickness: "15 mm",
      Material: "Forged 6061-T6",
      Type: "Hub-centric",
      Includes: "Extended studs, lug nuts",
      "TUV rating": "Yes",
    },
    fits: [
      { make: "BMW", model: "M3", years: [2015, 2026] },
      { make: "Volkswagen", model: "Golf GTI", years: [2015, 2026] },
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
    ],
    photos: ["mustangBlack", "handsWrench"],
  },
  {
    slug: "titanium-lug-nut-set",
    sku: "NS-WHL-0020",
    name: "Titanium Lug Nut Set",
    brand: "North Star",
    category: "wheels",
    price: 340,
    rating: 4.8,
    reviews: 142,
    stock: 55,
    blurb: "Grade-5 titanium, burnt-anodised. Saves under a kilo and is the only jewellery a wheel actually needs.",
    specs: {
      Material: "Grade 5 titanium",
      Thread: "M12 x 1.5",
      Seat: "60 deg cone",
      Quantity: "20 + key",
      Finish: "Burnt anodised",
    },
    fits: [
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
      { make: "Toyota", model: "GR86", years: [2022, 2026] },
      { make: "Mazda", model: "MX-5 Miata", years: [2016, 2026] },
    ],
    badges: ["new"],
    photos: ["amgYellow", "m4Yellow"],
  },

  {
    slug: "titanium-catback-exhaust",
    sku: "NS-EXH-7700",
    name: "Titanium Cat-Back Exhaust",
    brand: "Meridian",
    category: "exhaust",
    price: 3290,
    compareAt: 3690,
    rating: 4.9,
    reviews: 176,
    stock: 6,
    blurb:
      "Full titanium from the mid-pipe back, 11 kg lighter than stock, with burnt tips that colour further every time you use it properly.",
    specs: {
      Material: "Grade 1 titanium",
      "Pipe diameter": "76 mm",
      "Weight saving": "11.2 kg",
      "Sound level": "94 dB static",
      Tips: "Burnt titanium, 101 mm",
    },
    fits: [
      { make: "Toyota", model: "Supra", years: [2020, 2026] },
      { make: "BMW", model: "M2", years: [2016, 2026] },
      { make: "Honda", model: "Civic Type R", years: [2017, 2026] },
    ],
    badges: ["track", "bestseller"],
    photos: ["supercarRear", "sedanRear", "lambo"],
  },
  {
    slug: "equal-length-headers",
    sku: "NS-EXH-4100",
    name: "Equal-Length Headers",
    brand: "Northbound",
    category: "exhaust",
    price: 1450,
    rating: 4.7,
    reviews: 88,
    stock: 11,
    blurb: "Mandrel-bent 304 with genuinely equal primaries. Trades the boxer rumble for a cleaner top end and real area under the curve.",
    specs: {
      Material: "304 stainless",
      Primaries: "44 mm equal length",
      "Collector ": "4-1 merge",
      "Gain (measured)": "+11 whp above 4,500 rpm",
      "Tune required": "Yes",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Subaru", model: "WRX STI", years: [2015, 2021] },
    ],
    badges: ["track"],
    photos: ["engineWork", "sedanRear"],
  },
  {
    slug: "high-flow-downpipe",
    sku: "NS-EXH-3300",
    name: "High-Flow Catted Downpipe",
    brand: "Northbound",
    category: "exhaust",
    price: 890,
    rating: 4.6,
    reviews: 204,
    stock: 19,
    blurb: "200-cell metallic substrate in a 76 mm pipe. Keeps the check-engine light off while getting out of the turbo's way.",
    specs: {
      Diameter: "76 mm",
      Catalyst: "200-cell metallic",
      Material: "304 stainless, V-band",
      "Emissions ": "Off-road use in some regions",
    },
    fits: [
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Ford", model: "Focus RS", years: [2016, 2018] },
    ],
    photos: ["sedanRear", "gtr"],
  },
  {
    slug: "valved-axleback-exhaust",
    sku: "NS-EXH-2200",
    name: "Valved Axle-Back Exhaust",
    brand: "North Star",
    category: "exhaust",
    price: 1180,
    rating: 4.8,
    reviews: 267,
    stock: 21,
    blurb: "Vacuum-actuated valves on a remote. Quiet enough to leave at 6am, loud enough to justify the invoice.",
    specs: {
      Material: "304 stainless",
      Valves: "Vacuum-actuated, remote",
      "Sound range": "82-98 dB",
      Tips: "Quad 89 mm",
    },
    fits: [
      { make: "Ford", model: "Mustang", years: [2015, 2026] },
      { make: "Nissan", model: "Z", years: [2023, 2026] },
      { make: "BMW", model: "M3", years: [2015, 2026] },
    ],
    badges: ["bestseller"],
    photos: ["supercarRear", "ferrariRed"],
  },

  {
    slug: "iridium-ignition-coil-pack",
    sku: "NS-ELE-0800",
    name: "High-Output Ignition Coil Pack",
    brand: "Northbound",
    category: "electrical",
    price: 420,
    rating: 4.7,
    reviews: 311,
    stock: 48,
    blurb: "38% more spark energy than stock. Cures the high-boost misfire that no amount of new plugs will fix.",
    specs: {
      "Spark energy": "+38% vs OEM",
      Quantity: "4",
      "Coil type": "Coil-on-plug",
      "Operating temp": "-40 to 150 C",
    },
    fits: [
      { make: "Subaru", model: "WRX", years: [2015, 2026] },
      { make: "Volkswagen", model: "Golf R", years: [2015, 2026] },
      { make: "Ford", model: "Mustang", years: [2015, 2026] },
    ],
    badges: ["bestseller"],
    photos: ["solder", "engineBay"],
  },
  {
    slug: "wideband-o2-sensor-kit",
    sku: "NS-ELE-1400",
    name: "Wideband O2 Sensor + Gauge Kit",
    brand: "Meridian",
    category: "electrical",
    price: 389,
    rating: 4.8,
    reviews: 154,
    stock: 26,
    blurb: "Bosch LSU 4.9 sensor, 52 mm digital gauge, analogue output for logging. Stop guessing what the fuel map is doing.",
    specs: {
      Sensor: "Bosch LSU 4.9",
      "AFR range": "10.0 - 20.0",
      Gauge: "52 mm OLED",
      Output: "0-5 V analogue + serial",
      Includes: "Weld-in bung",
    },
    fits: [
      { make: "Subaru", model: "WRX STI", years: [2015, 2021] },
      { make: "Honda", model: "S2000", years: [2000, 2009] },
      { make: "Nissan", model: "370Z", years: [2009, 2020] },
    ],
    badges: ["new"],
    photos: ["cockpit", "truckDash"],
  },
  {
    slug: "lithium-lightweight-battery",
    sku: "NS-ELE-2600",
    name: "Lithium Lightweight Battery",
    brand: "North Star",
    category: "electrical",
    price: 640,
    compareAt: 720,
    rating: 4.6,
    reviews: 178,
    stock: 15,
    blurb: "LiFePO4 with an integrated BMS. Drops 12 kg off the nose of the car, which you feel on turn-in more than you expect.",
    specs: {
      Chemistry: "LiFePO4",
      Capacity: "20 Ah",
      "Cranking amps": "700 CCA",
      Weight: "4.1 kg",
      "Weight saving": "12.3 kg",
      BMS: "Integrated, thermal cut-off",
    },
    fits: [
      { make: "BMW", model: "M2", years: [2016, 2026] },
      { make: "Subaru", model: "BRZ", years: [2013, 2026] },
      { make: "Toyota", model: "GR86", years: [2022, 2026] },
    ],
    badges: ["track"],
    photos: ["evPort", "solder"],
  },
  {
    slug: "led-headlight-conversion",
    sku: "NS-ELE-3900",
    name: "LED Headlight Conversion",
    brand: "Northbound",
    category: "electrical",
    price: 520,
    rating: 4.5,
    reviews: 423,
    stock: 38,
    blurb: "Projector-matched LED with a genuine cut-off line. Brighter for you without blinding oncoming traffic.",
    specs: {
      "Colour temp": "5000 K",
      Output: "4,800 lm per side",
      "Beam pattern": "Sharp cut-off, projector-matched",
      "CANbus ": "Error-free",
      Lifespan: "30,000 h",
    },
    fits: [
      { make: "Ford", model: "F-150", years: [2015, 2026] },
      { make: "Ford", model: "Bronco", years: [2021, 2026] },
      { make: "Toyota", model: "Tacoma", years: [2016, 2026] },
    ],
    photos: ["tailLights", "truckDash"],
  },
  {
    slug: "programmable-ecu-plug-in",
    sku: "NS-ELE-9000",
    name: "Plug-In Programmable ECU",
    brand: "Meridian",
    category: "electrical",
    price: 1890,
    rating: 4.9,
    reviews: 71,
    stock: 4,
    blurb: "Factory harness plug-in, full standalone control, flex-fuel and launch control on tap. Bring your own tuner.",
    specs: {
      Connection: "OEM plug-in harness",
      Channels: "8 injector / 8 ignition",
      Features: "Flex-fuel, launch, anti-lag",
      Logging: "Internal 4 GB",
      Connectivity: "USB-C + CAN",
    },
    fits: [
      { make: "Subaru", model: "WRX STI", years: [2015, 2021] },
      { make: "Nissan", model: "GT-R", years: [2009, 2026] },
      { make: "Honda", model: "S2000", years: [2000, 2009] },
    ],
    badges: ["track", "new"],
    photos: ["solder", "cockpit", "robotLine"],
  },
];

export const PARTS: Part[] = SEEDS.map((seed, i) => {
  const { photos, ...rest } = seed;
  return {
    ...rest,
    id: `p${String(i + 1).padStart(3, "0")}`,
    images: photos.map((key) => photo(key, 1200, 1200)),
  };
});

export const BRANDS = Array.from(new Set(PARTS.map((p) => p.brand))).sort();

export const PRICE_BOUNDS: [number, number] = [
  Math.min(...PARTS.map((p) => p.price)),
  Math.max(...PARTS.map((p) => p.price)),
];

export function getPart(slug: string): Part | undefined {
  return PARTS.find((p) => p.slug === slug);
}

export function relatedParts(part: Part, limit = 4): Part[] {
  return PARTS.filter((p) => p.id !== part.id && p.category === part.category).slice(0, limit);
}

export function featuredParts(limit = 8): Part[] {
  return PARTS.filter((p) => p.badges?.includes("bestseller") || p.badges?.includes("new")).slice(0, limit);
}
