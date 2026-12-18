import { z } from "zod";
import { RESERVED_SLUGS } from "./constants";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Link must be at least 3 characters.")
  .max(30, "Link must be 30 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use only lowercase letters, numbers, and hyphens (no spaces or leading/trailing hyphens)."
  )
  .refine((val) => !RESERVED_SLUGS.has(val), {
    message: "This link is reserved. Please choose another one.",
  });

export const createTreeSchema = z.object({
  ownerName: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(60, "Name must be 60 characters or fewer."),
  slug: slugSchema.optional().or(z.literal("")),
});

export const sendGiftSchema = z.object({
  treeSlug: z.string().trim().min(1),
  boxSize: z.enum(["small", "medium", "large"]),
  boxColor: z.enum([
    "red",
    "green",
    "gold",
    "silver",
    "purple",
    "blue",
    "pink",
    "bronze",
    "ice",
    "champagne",
    "burgundy",
    "mint",
  ]),
  boxShape: z
    .enum(["square", "round", "tall", "heart", "flat", "circular"])
    .optional()
    .default("square"),
  boxMaterial: z
    .enum(["matte", "glossy", "metallic", "velvet", "snowflakes"])
    .optional()
    .default("matte"),
  senderName: z
    .string()
    .trim()
    .max(60, "Name must be 60 characters or fewer.")
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(1, "Please write a Christmas message.")
    .max(500, "Message must be 500 characters or fewer."),
});
