import { GiftColor, GiftMaterial, GiftShape, GiftSize } from "./types";

// Official unlock timestamp: December 25, 2026, 00:00:00 WAT (Africa/Lagos, UTC+1)
export const CHRISTMAS_UNLOCK_ISO = "2026-12-25T00:00:00+01:00";
export const CHRISTMAS_UNLOCK_MS = new Date(CHRISTMAS_UNLOCK_ISO).getTime();

export function isChristmasUnlocked(nowMs: number = Date.now()): boolean {
  return nowMs >= CHRISTMAS_UNLOCK_MS;
}

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "auth",
  "create",
  "dashboard",
  "login",
  "logout",
  "register",
  "signup",
  "tree",
  "trees",
  "gift",
  "gifts",
  "settings",
  "about",
  "help",
  "support",
  "terms",
  "privacy",
  "christmas",
  "santa",
  "null",
  "undefined",
]);

export const GIFT_SIZES: {
  value: GiftSize;
  label: string;
  description: string;
}[] = [
  {
    value: "small",
    label: "Small",
    description: "A sweet little keepsake",
  },
  {
    value: "medium",
    label: "Medium",
    description: "A classic wrapped surprise",
  },
  {
    value: "large",
    label: "Large",
    description: "A grand Christmas treasure",
  },
];

export const GIFT_COLORS: {
  value: GiftColor;
  label: string;
  boxPrimary: string;
  boxSecondary: string;
  ribbon: string;
}[] = [
  {
    value: "red",
    label: "Christmas Red",
    boxPrimary: "#B52E37",
    boxSecondary: "#842B32",
    ribbon: "#D9AE59",
  },
  {
    value: "green",
    label: "Emerald Green",
    boxPrimary: "#174B39",
    boxSecondary: "#103B2E",
    ribbon: "#F5D99B",
  },
  {
    value: "gold",
    label: "Warm Gold",
    boxPrimary: "#D9AE59",
    boxSecondary: "#B68934",
    ribbon: "#B52E37",
  },
  {
    value: "silver",
    label: "Winter Silver",
    boxPrimary: "#C8D1D3",
    boxSecondary: "#9AA7AA",
    ribbon: "#B52E37",
  },
  {
    value: "purple",
    label: "Royal Plum",
    boxPrimary: "#6B3A7D",
    boxSecondary: "#4C255A",
    ribbon: "#F5D99B",
  },
  {
    value: "blue",
    label: "Midnight Blue",
    boxPrimary: "#244C7A",
    boxSecondary: "#173457",
    ribbon: "#D9AE59",
  },
  {
    value: "pink",
    label: "Frosted Rose",
    boxPrimary: "#C95B78",
    boxSecondary: "#9D3E58",
    ribbon: "#F7F0DF",
  },
  {
    value: "bronze",
    label: "Warm Bronze",
    boxPrimary: "#A97142",
    boxSecondary: "#7A4E29",
    ribbon: "#F5D99B",
  },
  {
    value: "ice",
    label: "Ice Blue",
    boxPrimary: "#7CC6D6",
    boxSecondary: "#4A95A6",
    ribbon: "#FFFFFF",
  },
  {
    value: "champagne",
    label: "Champagne",
    boxPrimary: "#E8D5B7",
    boxSecondary: "#C5AE8A",
    ribbon: "#B52E37",
  },
  {
    value: "burgundy",
    label: "Deep Burgundy",
    boxPrimary: "#6E1D2A",
    boxSecondary: "#491019",
    ribbon: "#D9AE59",
  },
  {
    value: "mint",
    label: "Frosted Mint",
    boxPrimary: "#6ABEA3",
    boxSecondary: "#439178",
    ribbon: "#FFFFFF",
  },
];

export const GIFT_SHAPES: { value: GiftShape; label: string }[] = [
  { value: "square", label: "Classic Box" },
  { value: "round", label: "Hatbox" },
  { value: "tall", label: "Tall Tower" },
  { value: "heart", label: "Heart Box" },
  { value: "flat", label: "Flat Box" },
  { value: "circular", label: "Circular" },
];

export const GIFT_MATERIALS: {
  value: GiftMaterial;
  label: string;
  roughness: number;
  metalness: number;
}[] = [
  { value: "matte", label: "Matte Paper", roughness: 0.78, metalness: 0.05 },
  { value: "glossy", label: "Glossy Foil", roughness: 0.18, metalness: 0.25 },
  { value: "metallic", label: "Metallic", roughness: 0.22, metalness: 0.82 },
  { value: "velvet", label: "Velvet", roughness: 0.95, metalness: 0.02 },
  { value: "snowflakes", label: "Snowflakes", roughness: 0.45, metalness: 0.35 },
];

export function getGiftColorConfig(color: GiftColor) {
  return GIFT_COLORS.find((c) => c.value === color) ?? GIFT_COLORS[0];
}
