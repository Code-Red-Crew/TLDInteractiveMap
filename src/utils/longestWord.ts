/** Number of letters of the longest word, for text whose words must not be broken. */
export const longestWord = (words: string) =>
  Math.max(...words.split(/\s+/).map((word) => word.length));
