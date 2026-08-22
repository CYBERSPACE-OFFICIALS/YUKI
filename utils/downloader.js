const axios = require('axios');

// TikTok downloads via TikWM, this is a free public endpoint, no key needed.
async function downloadTikTok(url) {
  try {
    const response = await axios.get('https://www.tikwm.com/api/', { params: { url } });
    const data = response.data && response.data.data;
    if (!data) return null;
    return {
      videoUrl: data.play,
      title: data.title,
      author: data.author ? data.author.nickname : undefined,
    };
  } catch (err) {
    console.error('TikTok download failed:', err.message);
    return null;
  }
}

function extractYoutubeId(url) {
  const match = url.match(/(?:v=|\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

// YouTube mp3 and mp4 downloads use RapidAPI, requires a RAPIDAPI_KEY in your .env file.
// Sign up for a free key at rapidapi.com and subscribe to the "youtube-mp36" API,
// or swap in your preferred provider here.
async function downloadYoutubeMp3(url) {
  const videoId = extractYoutubeId(url);
  if (!videoId) return null;
  if (!process.env.RAPIDAPI_KEY) {
    return { error: 'missing_key' };
  }
  try {
    const response = await axios.get('https://youtube-mp36.p.rapidapi.com/dl', {
      params: { id: videoId },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'youtube-mp36.p.rapidapi.com',
      },
    });
    return response.data;
  } catch (err) {
    console.error('YouTube mp3 download failed:', err.message);
    return null;
  }
}

async function downloadYoutubeMp4(url) {
  const videoId = extractYoutubeId(url);
  if (!videoId) return null;
  if (!process.env.RAPIDAPI_KEY) {
    return { error: 'missing_key' };
  }
  try {
    const response = await axios.get('https://youtube-mp3-download1.p.rapidapi.com/dl', {
      params: { id: videoId },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'youtube-mp3-download1.p.rapidapi.com',
      },
    });
    return response.data;
  } catch (err) {
    console.error('YouTube mp4 download failed:', err.message);
    return null;
  }
}

// Instagram and Pinterest downloads also use RapidAPI style providers,
// requires a RAPIDAPI_KEY. Subscribe to an instagram/pinterest downloader
// API on rapidapi.com and adjust the host below to match it.
async function downloadInstagram(url) {
  if (!process.env.RAPIDAPI_KEY) {
    return { error: 'missing_key' };
  }
  try {
    const response = await axios.get('https://instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com/index', {
      params: { url },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com',
      },
    });
    return response.data;
  } catch (err) {
    console.error('Instagram download failed:', err.message);
    return null;
  }
}

async function downloadFacebook(url) {
  if (!process.env.RAPIDAPI_KEY) {
    return { error: 'missing_key' };
  }
  try {
    const response = await axios.get('https://facebook-reel-and-video-downloader.p.rapidapi.com/app/main.php', {
      params: { url },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'facebook-reel-and-video-downloader.p.rapidapi.com',
      },
    });
    return response.data;
  } catch (err) {
    console.error('Facebook download failed:', err.message);
    return null;
  }
}



// Pinterest downloads use RapidAPI as well, requires a RAPIDAPI_KEY.
// Subscribe to a pinterest downloader API on rapidapi.com and adjust the host below.
async function downloadPinterest(url) {
  if (!process.env.RAPIDAPI_KEY) {
    return { error: 'missing_key' };
  }
  try {
    const response = await axios.get('https://pinterest-video-and-image-downloader.p.rapidapi.com/pinterest', {
      params: { url },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'pinterest-video-and-image-downloader.p.rapidapi.com',
      },
    });
    return response.data;
  } catch (err) {
    console.error('Pinterest download failed:', err.message);
    return null;
  }
}

module.exports = {
  downloadTikTok,
  downloadYoutubeMp3,
  downloadYoutubeMp4,
  downloadInstagram,
  downloadFacebook,
  downloadPinterest,
  extractYoutubeId,
};
