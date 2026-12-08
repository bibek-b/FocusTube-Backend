import normalizeText from "./normalizeText";

export default function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = normalizeText(text);
  const normalizedKeyword = normalizeText(keyword);

  return ` ${normalizedText} `.includes(
    ` ${normalizedKeyword} `
  );
}