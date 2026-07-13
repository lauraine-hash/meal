// Recipes are stored with a bare video id (recipes.youtube_id), matching
// what the recipe-detail page embeds (`youtube.com/embed/${youtube_id}`).
// Users, understandably, paste a full URL instead - this pulls the id out
// of every common shape YouTube uses so the video actually shows up:
//   https://www.youtube.com/watch?v=dQw4w9WgXcQ
//   https://youtu.be/dQw4w9WgXcQ
//   https://www.youtube.com/embed/dQw4w9WgXcQ
//   https://www.youtube.com/shorts/dQw4w9WgXcQ
//   https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s   (extra params ignored)
function extractYouTubeId(url) {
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

  // Someone may have just pasted the bare 11-character id itself.
  if (/^[\w-]{11}$/.test(url.trim())) return url.trim();

  return null;
}

module.exports = { extractYouTubeId };
