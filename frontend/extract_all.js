import ytpl from 'ytpl';
import fs from 'fs';

async function fetchAll() {
  try {
    const playlist = await ytpl('UUvfwbYtS6vzCEsE7rtwJfuA', { limit: Infinity });
    const videos = playlist.items.map(i => ({
      title: i.title,
      videoId: i.id
    }));
    fs.writeFileSync('all_videos.json', JSON.stringify(videos, null, 2));
    console.log("Fetched " + videos.length + " videos");
  } catch (err) {
    console.error("error:", err);
  }
}

fetchAll();
