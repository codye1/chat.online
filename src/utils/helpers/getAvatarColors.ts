// Each person's tone, light and deep. White has 4.5:1 contrast on the deep
// one; the light one is for text on dark surfaces.
const AVATAR_COLORS = [
  ["#f0a596", "#a64b3c"],
  ["#dfb565", "#8a6116"],
  ["#b3c97c", "#59702a"],
  ["#7fcdb0", "#23765a"],
  ["#98bfea", "#3b6a9c"],
  ["#c8a9ea", "#735197"],
  ["#eda0c0", "#a24470"],
] as const;

const getAvatarColors = (seed: string) => {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

export default getAvatarColors;
