export type GiftSize = "small" | "medium" | "large";

export type GiftShape =
  | "square"
  | "round"
  | "tall"
  | "heart"
  | "flat"
  | "circular";

export type GiftMaterial =
  | "matte"
  | "glossy"
  | "metallic"
  | "velvet"
  | "snowflakes";

export type GiftColor =
  | "red"
  | "green"
  | "gold"
  | "silver"
  | "purple"
  | "blue"
  | "pink"
  | "bronze"
  | "ice"
  | "champagne"
  | "burgundy"
  | "mint";

export interface TreeRecord {
  id: string;
  owner_id: string | null;
  owner_name: string;
  slug: string;
  event_year: number;
  created_at: string;
  updated_at: string;
}

export interface SafeGiftMetadata {
  id: string;
  tree_id: string;
  box_size: GiftSize;
  box_color: GiftColor;
  box_shape?: GiftShape;
  box_material?: GiftMaterial;
  created_at: string;
}

export interface UnlockedGift extends SafeGiftMetadata {
  sender_name: string | null;
  is_anonymous: boolean;
  message: string;
}
