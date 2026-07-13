// Mirrors server/utils/youtube.js - used here just to render a live preview
// as the user types/pastes a link. The server re-extracts it independently
// at approval time, so this is purely a UX nicety, not a trust boundary.
export function extractYouTubeId(url) {
  if (!url) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/shorts\/)([\w-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  if (/^[\w-]{11}$/.test(url.trim())) return url.trim();

  return null;
}
