import { z } from "zod";
import { ZODIAC_SIGNS } from "./zodiac";

export const SUPPORTED_LANGUAGES = [
  "English", "Hindi", "Bengali", "Spanish", "French", "German",
] as const;

export const zodiacSchema = z.enum(ZODIAC_SIGNS);
export const languageSchema = z.enum(SUPPORTED_LANGUAGES).default("English");

// Allow letters (incl. unicode), spaces, hyphens, apostrophes, periods, commas.
// Reject newlines and control chars to prevent prompt-injection-style payloads.
const SAFE_TEXT = /^[\p{L}\p{M}0-9 ,.\-'’()]+$/u;

export const safeName = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(SAFE_TEXT, "Invalid characters");

export const safePlace = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(SAFE_TEXT, "Invalid characters");
