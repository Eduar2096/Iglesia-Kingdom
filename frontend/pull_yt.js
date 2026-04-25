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
        // Limit to 500 for ~3 years assuming 3 videos a week (3 * 52 * 3 = 468)
        if (allVideos.length > 500) break;
      } catch(e) {
        console.log("Fin de paginación o limite alcanzado.");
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

  // Deduplicamos
  const uniqueVideos = [];
  const seen = new Set();
  for (const v of rawData) {
    if (!seen.has(v.videoId)) {
      seen.add(v.videoId);
      uniqueVideos.push(v);
    }
  }

  console.log("Videos unicos totales a procesar (historial de 3 años):", uniqueVideos.length);

  // LOGICA DE ORDENAMIENTO
  const seriesMap = {};
  const especiales = [];

  function getPartNumber(title) {
    let m = title.match(/PART(?:E)?\s*(\d+)/i);
    return m ? parseInt(m[1]) : 9999;
  }

  for (const video of uniqueVideos) {
    let title = video.title.trim();
    let split = title.split(/\s+[/\\-]\s+PART(?:E)?\s*\d+/i);
    if (split.length > 1) {
      let sName = split[0].trim();
      if (!seriesMap[sName]) seriesMap[sName] = [];
      seriesMap[sName].push(video);
    } else {
      let m = title.match(/(.*?)\s*PART(?:E)?\s*\d+$/i);
      if (m) {
        let sName = m[1].trim();
        if (!seriesMap[sName]) seriesMap[sName] = [];
        seriesMap[sName].push(video);
      } else {
        especiales.push(video);
      }
    }
  }

  const seriesData = [];

  for (const sName in seriesMap) {
    // Del mas nuevo (parte mayor) al mas viejo (parte menor)
    seriesMap[sName].sort((a,b) => getPartNumber(b.title) - getPartNumber(a.title));
    seriesData.push({
      id: sName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      title: sName,
      description: 'Enseñanzas de la serie ' + sName,
      videos: seriesMap[sName]
    });
  }

  // Agrupación de prefijos en especiales
  const prefixMap = {};
  for(let i=especiales.length-1; i>=0; i--) {
      let t = especiales[i].title;
      let s = t.split(':')[0].trim();
      // Si tiene estructura similar
      if(s !== t && s.length > 5) {
          if(!prefixMap[s]) prefixMap[s] = [];
          prefixMap[s].push(especiales[i]);
      } else {
          // Buscamos otras series que tengan comillas o prefijos " - "
          let dashSplit = t.split(' - ');
          if(dashSplit.length > 1 && dashSplit[0].length > 5) {
              let ds = dashSplit[0];
              if(!prefixMap[ds]) prefixMap[ds] = [];
              prefixMap[ds].push(especiales[i]);
          }
      }
  }

  for (const p in prefixMap) {
      if(prefixMap[p].length >= 3) {
          seriesData.push({
              id: p.toLowerCase().replace(/[^a-z0-9]/g, '_'),
              title: p,
              description: 'Enseñanzas de la serie ' + p,
              videos: prefixMap[p]
          });
          prefixMap[p].forEach(v => {
              const idx = especiales.indexOf(v);
              if(idx > -1) especiales.splice(idx, 1);
          });
      }
  }

  // Las fechas en YT ya vienen de más nuevo a más viejo
  seriesData.sort((a,b) => a.title.localeCompare(b.title));

  seriesData.push({
    id: 'especiales',
    title: 'Prédicas Especiales e Invidados',
    description: 'Predicaciones independientes, especiales y mensajes sin serie.',
    videos: especiales
  });

  const content = `// Historial completo (${uniqueVideos.length} videos) \nexport const seriesData = ${JSON.stringify(seriesData, null, 2)};\n`;

  fs.writeFileSync('src/data/seriesData.ts', content);
  console.log("¡Éxito! Archivo generado con", uniqueVideos.length, "predicaciones.");
}

fetchAllYt();
