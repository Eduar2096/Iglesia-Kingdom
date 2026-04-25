import fs from 'fs';

const data = JSON.parse(fs.readFileSync('yt_videos_all.json', 'utf8'));

const seriesMap = {};
const especiales = [];

for (const video of data) {
  let title = video.title.trim();
  // Attempt to parse 'SERIES NAME / PARTE X' or 'SERIES NAME - PARTE X'
  let split = title.split(/\s+[/\\-]\s+PARTE\s*\d+/i);
  if (split.length > 1) {
    let sName = split[0].trim();
    if (!seriesMap[sName]) seriesMap[sName] = [];
    seriesMap[sName].push(video);
  } else {
    // maybe "PARTE X" is at the end without slash?
    let m = title.match(/(.*?)\s*PARTE\s*\d+$/i);
    if (m) {
      let sName = m[1].trim();
      if (!seriesMap[sName]) seriesMap[sName] = [];
      seriesMap[sName].push(video);
    } else {
      // Look for series that just have the exact same name or we treat them as especiales
      // To prevent generating a series for one video, we just put in especiales
      especiales.push(video);
    }
  }
}

// Función auxiliar para extraer el número de parte si existe
function getPartNumber(title) {
  let m = title.match(/PARTE\s*(\d+)/i);
  return m ? parseInt(m[1]) : 9999;
}

const seriesData = [];

for (const sName in seriesMap) {
  // Ordenar videos por numero de parte
  seriesMap[sName].sort((a,b) => getPartNumber(a.title) - getPartNumber(b.title));
  seriesData.push({
    id: sName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    title: sName,
    description: 'Enseñanzas de la serie ' + sName,
    videos: seriesMap[sName]
  });
}

// Some videos in especiales might share identical prefixes before a colon, let's group if there are >= 3.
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
        prefixMap[p].sort((a,b) => getPartNumber(a.title) - getPartNumber(b.title));
        seriesData.push({
            id: p.toLowerCase().replace(/[^a-z0-9]/g, '_'),
            title: p,
            description: 'Enseñanzas de la serie ' + p,
            videos: prefixMap[p]
        });
        // remove from especiales
        prefixMap[p].forEach(v => {
            const idx = especiales.indexOf(v);
            if(idx > -1) especiales.splice(idx, 1);
        });
    }
}

// Ordenar las seriesData globalmente (omitimos especiales por ahora)
seriesData.sort((a,b) => a.title.localeCompare(b.title));

seriesData.push({
  id: 'especiales',
  title: 'Prédicas Especiales y Mensajes sin Serie',
  description: 'Todas las predicaciones y dinámicas individuales que no forman parte de una serie formal.',
  videos: especiales
});

const content = `// Auto-generado con 210 videos
export const seriesData = ${JSON.stringify(seriesData, null, 2)};
`;

fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync('src/data/seriesData.ts', content);
console.log("Generado src/data/seriesData.ts ordenado exitosamente");
