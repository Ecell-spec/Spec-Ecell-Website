/**
 * Converts any Google Drive share link or external URL into a direct image URL.
 * Supports:
 * - Google Drive share link: https://drive.google.com/file/d/1A2B3C.../view?usp=sharing
 * - Google Drive open link: https://drive.google.com/open?id=1A2B3C...
 * - Regular image URL / local path: /images/... or https://...
 */
export function getDirectImageUrl(url: string): string {
  if (!url) return '';

  // Extract file ID from Google Drive URL patterns
  const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
  const match = url.match(driveRegex);

  if (match && match[1]) {
    const fileId = match[1];
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }

  return url;
}
