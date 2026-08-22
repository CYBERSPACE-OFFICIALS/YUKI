const fs = require('fs');
const path = require('path');

const MEDIA_DIR = path.join(__dirname, '..', 'media');

// Make sure the folder exists so the bot doesn't crash if it's missing.
if (!fs.existsSync(MEDIA_DIR)) {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
const VIDEO_EXT = ['.mp4', '.mov', '.gif'];

// Picks one random file from /media and tells you whether it's a photo or video.
function getRandomMedia() {
  let files = [];
  try {
    files = fs.readdirSync(MEDIA_DIR).filter((f) => {
      const ext = path.extname(f).toLowerCase();
      return IMAGE_EXT.includes(ext) || VIDEO_EXT.includes(ext);
    });
  } catch (err) {
    return null;
  }

  if (files.length === 0) return null;

  const chosen = files[Math.floor(Math.random() * files.length)];
  const ext = path.extname(chosen).toLowerCase();
  const type = VIDEO_EXT.includes(ext) ? 'video' : 'photo';

  return {
    filePath: path.join(MEDIA_DIR, chosen),
    type,
  };
}

module.exports = { getRandomMedia, MEDIA_DIR };
