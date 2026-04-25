import fs from 'fs';

const rawData = JSON.parse(fs.readFileSync('yt_videos_all.json', 'utf8'));

// Deduplicate by videoId
const uniqueVideos = [];
const seen = new Set();
for (const v of rawData) {
  if (!seen.has(v.videoId)) {
    seen.add(v.videoId);
    uniqueVideos.push(v);
  }
}

console.log("Real unique videos:", uniqueVideos.length);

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
  seriesMap[sName].sort((a,b) => getPartNumber(b.title) - getPartNumber(a.title));
  seriesData.push({
    id: sName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    title: sName,
    description: 'Enseñanzas de la serie ' + sName,
    videos: seriesMap[sName]
  });
}

// Group especiales with identical prefixes
const prefixMap = {};
for(let i=especiales.length-1; i>=0; i--) {
    let t = especiales[i].title;
    let s = t.split(':')[0].trim();
    if(s !== t && s.length > 5) {
        if(!prefixMap[s]) prefixMap[s] = [];
        prefixMap[s].push(especiales[i]);
    }
}
for (const p in prefixMap) {
    if(prefixMap[p].length >= 3) {
        prefixMap[p].sort((a,b) => getPartNumber(b.title) - getPartNumber(a.title));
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

seriesData.sort((a,b) => a.title.localeCompare(b.title));

seriesData.push({
  id: 'especiales',
  title: 'Prédicas Especiales y Mensajes sin Serie',
  description: 'Todas las predicaciones y dinámicas individuales que no forman parte de una serie formal.',
  videos: especiales
});

const content = `// Auto-generado con ${uniqueVideos.length} videos reales deduplicados\nexport const seriesData = ${JSON.stringify(seriesData, null, 2)};\n`;

fs.writeFileSync('src/data/seriesData.ts', content);
console.log("Limpieza exitosa, datos deduplicados.");
