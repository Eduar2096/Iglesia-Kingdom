import fs from 'fs';

const rawData = JSON.parse(fs.readFileSync('all_channel_videos.json', 'utf8'));

// Deduplicamos
const uniqueVideos = [];
const seen = new Set();
for (const v of rawData) {
  if (!seen.has(v.videoId)) {
    seen.add(v.videoId);
    uniqueVideos.push(v);
  }
}

// yt returns them logically newest to oldest automatically
const content = `// Historial plano (${uniqueVideos.length} videos) \nexport const videosData = ${JSON.stringify(uniqueVideos, null, 2)};\n`;

fs.writeFileSync('src/data/videosData.ts', content);
console.log("¡Éxito! Archivo plano generado con", uniqueVideos.length, "predicaciones.");
