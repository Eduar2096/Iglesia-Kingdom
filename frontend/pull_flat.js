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
        console.log(`Descargados ${allVideos.length} videos...`);
        if (allVideos.length > 500) break;
      } catch(e) {
        break;
      }
    }
  } catch (e) {
    console.log("Error al obtener videos:", e);
  }

  const rawData = allVideos.filter(v => v.id).map(v => ({
    title: v.title?.text || v.title || 'Untitled',
    videoId: v.id
  }));

  const uniqueVideos = [];
  const seen = new Set();
  for (const v of rawData) {
    if (!seen.has(v.videoId)) {
      seen.add(v.videoId);
      uniqueVideos.push(v);
    }
  }

  const content = `// Historial plano (${uniqueVideos.length} videos) \nexport const videosData = ${JSON.stringify(uniqueVideos, null, 2)};\n`;

  fs.mkdirSync('src/data', { recursive: true });
  fs.writeFileSync('src/data/videosData.ts', content);
  console.log("¡Éxito! Archivo generado con", uniqueVideos.length, "predicaciones.");
}

fetchAllYt();
