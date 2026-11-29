export const FONTS = [
  "Playfair Display",
  "Cormorant Garamond",
  "Lora",
  "Noto Serif",
  "Montserrat",
  "Poppins",
];

/** Script fonts used for names and the brand logo. */
export const SCRIPT_FONTS = ["Dancing Script", "Great Vibes"];

export const FONT_LINK =
  "https://fonts.googleapis.com/css2?" +
  [...FONTS, ...SCRIPT_FONTS, "Be Vietnam Pro"]
    .map((f) => `family=${f.replace(/ /g, "+")}:${f === "Great Vibes" ? "" : "wght@400;600;700"}`.replace(/:$/, ""))
    .join("&") +
  "&display=swap";
