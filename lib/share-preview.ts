/**
 * Link-preview (Open Graph) helpers for public signup pages.
 *
 * WhatsApp, iMessage, etc. show small square images as a compact thumbnail
 * beside the title, and large images as a full-width banner. Signup links use
 * the small thumbnail so shared previews stay compact.
 */

export const SHARE_THUMBNAIL = {
  url: '/share-thumbnail.png',
  width: 200,
  height: 200,
  alt: 'SignupSmartly',
} as const;

/** Strip the markdown used in event descriptions so previews show plain text. */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images → alt text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links → link text
    .replace(/(\*\*|__)(.+?)\1/g, '$2') // bold
    .replace(/(\*|_)(.+?)\1/g, '$2') // italic
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/^\s{0,3}#{1,6}\s+/gm, '') // headings
    .replace(/^\s{0,3}>\s?/gm, '') // blockquotes
    .replace(/^\s*[-*+]\s+/gm, '') // bullets
    .replace(/\s+/g, ' ')
    .trim();
}

/** Plain-text preview, cut at a word boundary with an ellipsis when too long. */
export function sharePreviewDescription(
  description: string | null | undefined,
  maxLength = 160
): string {
  const text = description ? markdownToPlainText(description) : '';
  if (!text) return 'Sign up for a volunteer spot.';
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(
    /[\s.,;:!?—–-]+$/,
    ''
  );
  return `${trimmed}…`;
}
