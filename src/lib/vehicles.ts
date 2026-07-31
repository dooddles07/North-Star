export type Vehicle = {
  year: number;
  make: string;
  model: string;
};

export type FitmentRef = {
  make: string;
  model: string;
  /** Inclusive [from, to] model-year range this part is validated against. */
  years: [number, number];
};

/** Make -> models -> supported year range. Drives the Year/Make/Model selects. */
export const VEHICLE_TREE: Record<string, Record<string, [number, number]>> = {
  Subaru: {
    WRX: [2015, 2026],
    "WRX STI": [2015, 2021],
    BRZ: [2013, 2026],
    Forester: [2014, 2026],
  },
  Toyota: {
    Supra: [2020, 2026],
    "GR86": [2022, 2026],
    "GR Corolla": [2023, 2026],
    Tacoma: [2016, 2026],
  },
  Honda: {
    "Civic Type R": [2017, 2026],
    Civic: [2016, 2026],
    "S2000": [2000, 2009],
    Accord: [2018, 2026],
  },
  Ford: {
    Mustang: [2015, 2026],
    "Focus RS": [2016, 2018],
    "F-150": [2015, 2026],
    Bronco: [2021, 2026],
  },
  BMW: {
    M3: [2015, 2026],
    M2: [2016, 2026],
    "330i": [2019, 2026],
  },
  Volkswagen: {
    "Golf R": [2015, 2026],
    "Golf GTI": [2015, 2026],
    Jetta: [2019, 2026],
  },
  Nissan: {
    "370Z": [2009, 2020],
    "Z": [2023, 2026],
    "GT-R": [2009, 2026],
  },
  Mazda: {
    "MX-5 Miata": [2016, 2026],
    Mazda3: [2019, 2026],
  },
};

export const MAKES = Object.keys(VEHICLE_TREE).sort();

export function modelsFor(make: string): string[] {
  return Object.keys(VEHICLE_TREE[make] ?? {}).sort();
}

export function yearsFor(make: string, model: string): number[] {
  const range = VEHICLE_TREE[make]?.[model];
  if (!range) return [];
  const [from, to] = range;
  const years: number[] = [];
  for (let y = to; y >= from; y--) years.push(y);
  return years;
}

export function formatVehicle(v: Vehicle): string {
  return `${v.year} ${v.make} ${v.model}`;
}

/** A part fits when make + model match and the year falls inside the range. */
export function fitsVehicle(fits: FitmentRef[], vehicle: Vehicle | null): boolean {
  if (!vehicle) return false;
  return fits.some(
    (f) =>
      f.make === vehicle.make &&
      f.model === vehicle.model &&
      vehicle.year >= f.years[0] &&
      vehicle.year <= f.years[1],
  );
}
