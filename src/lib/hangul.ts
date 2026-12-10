const HANGUL_SYLLABLE_START = 0xac00;
const HANGUL_SYLLABLE_END = 0xd7a3;
const HANGUL_JAMO_START = 0x3131;
const HANGUL_JAMO_END = 0x318e;

/** True when every character in `text` is a Hangul syllable or compatibility jamo. */
export function isHangul(text: string): boolean {
  if (text.length === 0) return false;
  return [...text].every((char) => {
    const code = char.codePointAt(0)!;
    return (
      (code >= HANGUL_SYLLABLE_START && code <= HANGUL_SYLLABLE_END) ||
      (code >= HANGUL_JAMO_START && code <= HANGUL_JAMO_END)
    );
  });
}
