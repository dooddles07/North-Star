/**
 * Curated Unsplash pool. Every ID below was fetched and visually confirmed -
 * none are guessed. Photos are grouped so that the image on a listing always
 * plausibly depicts its category (application photography, the same convention
 * real parts catalogues use when a studio shot is unavailable).
 */

const U = "https://images.unsplash.com/";

export function img(id: string, w = 1200, h = 1200): string {
  return `${U}${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;
}

export const PHOTOS = {
  // Engine bays, mechanics, hardware
  engineBay: "photo-1486262715619-67b85e0b08d3",
  engineWork: "photo-1487754180451-c456f719a1fc",
  engineOpenHood: "photo-1606577924006-27d39b132ae2",
  engineMechanic: "photo-1615906655593-ad0386982a0f",
  engineGarage: "photo-1625047509168-a7026f36de04",
  handsWrench: "photo-1619642751034-765dfdf7c58e",
  handsPart: "photo-1599256872237-5dcc0fbe9668",

  // Suspension / chassis / manufacturing
  coiloverRack: "photo-1530046339160-ce3e530c7d2f",
  bodyInWhite: "photo-1567789884554-0b844b597180",
  robotLine: "photo-1581091226825-a6a2a5aee158",

  // Electrical
  solder: "photo-1581092918056-0c4c3acd3789",
  evPort: "photo-1593941707882-a5bba14938c7",
  cockpit: "photo-1449965408869-eaa3f722e40d",
  truckDash: "photo-1610647752706-3bb12232b3ab",
  tailLights: "photo-1493238792000-8113da705763",

  // Brakes / wheels (wheel-and-caliper forward)
  mustangFront: "photo-1494976388531-d1058494cdd8",
  camaroBlue: "photo-1552519507-da3b142c6e3d",
  m3Grey: "photo-1580273916550-e323be2ae537",
  porsche911: "photo-1580274455191-1c62238fa333",
  m2Blue: "photo-1541443131876-44b03de101c5",
  mustangBlack: "photo-1547744152-14d985cb937f",
  m4Yellow: "photo-1568844293986-8d0400bd4745",
  amgYellow: "photo-1605559424843-9e4c228bf1c2",
  bmw7: "photo-1601362840469-51e4d8d58785",

  // Exhaust / rear three-quarter
  sedanRear: "photo-1503376780353-7e6692767b70",
  supercarRear: "photo-1571607388263-1044f9ea01dd",
  gtr: "photo-1568605117036-5fe5e7bab0b7",
  lambo: "photo-1544829099-b9a0c07fad1a",

  // Cinematic / hero / editorial
  garageDark: "photo-1492144534655-ae79c964c9d7",
  garageNeon: "photo-1518987048-93e29699e79a",
  garageCyan: "photo-1626668893632-6f3a4466d22f",
  garageBlackCar: "photo-1607603750909-408e193868c7",
  audiWhite: "photo-1517524008697-84bbe3c3fd98",
  ferrariRed: "photo-1583121274602-3e2820c69888",
} as const;

export type PhotoKey = keyof typeof PHOTOS;

export function photo(key: PhotoKey, w = 1200, h = 1200): string {
  return img(PHOTOS[key], w, h);
}
