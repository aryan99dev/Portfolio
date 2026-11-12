export interface SplitChar {
  /** The single character for this entry. */
  char: string;
  /** Position of the character in the original string. */
  index: number;
  /** True for whitespace characters such as spaces, tabs and newlines. */
  space: boolean;
}

/**
 * Splits a string into individual characters while keeping each character's
 * position and whitespace information. Unicode-safe: uses code point
 * iteration so surrogate pairs (e.g. emoji) are not broken apart.
 */
export function textSplitter(text: string): SplitChar[] {
  return Array.from(text ?? '').map((char, index) => ({
    char,
    index,
    space: !char.trim()
  }));
}

export default textSplitter;
