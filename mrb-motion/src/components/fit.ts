/** Pick a font size so long titles still fit. */
export const titleSize = (text: string, vertical: boolean) => {
  const n = text.length;
  if (vertical) return n <= 28 ? 84 : n <= 56 ? 68 : 54;
  return n <= 36 ? 104 : n <= 70 ? 84 : 64;
};
