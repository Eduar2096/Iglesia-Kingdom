import { Innertube, UniversalCache } from 'youtubei.js';
import fs from 'fs';

async function fetchAllYt() {
  console.log("Inicializando YouTube scraper...");
  const yt = await Innertube.create({ cache: new UniversalCache(false) });
  const channel = await yt.getChannel('UCvfwbYtS6vzCEsE7rtwJfuA');
  
  let allVideos = [];
  try {
    const videosTab = await channel.getVideos();
    allVideos.push(...videosTab.videos);
    
    let currentFeed = videosTab;
    while(currentFeed.has_continuation) {
      try {
        currentFeed = await currentFeed.getContinuation();
        allVideos.push(...currentFeed.videos);
        console.log(`Fetched ${allVideos.length} videos...`);
        if (allVideos.length > 500) break; // limite seguro
      } catch(e) {
        console.log("Stopped continuation:", e.message);
        break;
      }
    }
  } catch (e) {
    console.log("Error finding videos:", e);
  }

  const mapped = allVideos.filter(v => v.id).map(v => ({
    title: v.title?.text || v.title || 'Untitled',
    videoId: v.id
  }));

  fs.writeFileSync('all_channel_videos.json', JSON.stringify(mapped, null, 2));
  console.log("TOTAL extraido:", mapped.length);
}

fetchAllYt();
