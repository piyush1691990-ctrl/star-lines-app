export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;
export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export const ZODIAC_GLYPH: Record<ZodiacSign, string> = {
  Aries: "♈︎", Taurus: "♉︎", Gemini: "♊︎", Cancer: "♋︎",
  Leo: "♌︎", Virgo: "♍︎", Libra: "♎︎", Scorpio: "♏︎",
  Sagittarius: "♐︎", Capricorn: "♑︎", Aquarius: "♒︎", Pisces: "♓︎",
};

export function inferZodiac(birthDate: string): ZodiacSign | null {
  if (!birthDate) return null;
  const d = new Date(birthDate);
  if (isNaN(d.getTime())) return null;
  const m = d.getUTCMonth() + 1, day = d.getUTCDate();
  const after = (mm: number, dd: number) => m > mm || (m === mm && day >= dd);
  const before = (mm: number, dd: number) => m < mm || (m === mm && day <= dd);
  if (after(3, 21) && before(4, 19)) return "Aries";
  if (after(4, 20) && before(5, 20)) return "Taurus";
  if (after(5, 21) && before(6, 20)) return "Gemini";
  if (after(6, 21) && before(7, 22)) return "Cancer";
  if (after(7, 23) && before(8, 22)) return "Leo";
  if (after(8, 23) && before(9, 22)) return "Virgo";
  if (after(9, 23) && before(10, 22)) return "Libra";
  if (after(10, 23) && before(11, 21)) return "Scorpio";
  if (after(11, 22) && before(12, 21)) return "Sagittarius";
  if (after(12, 22) || before(1, 19)) return "Capricorn";
  if (after(1, 20) && before(2, 18)) return "Aquarius";
  return "Pisces";
}
