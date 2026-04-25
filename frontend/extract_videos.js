import fs from 'fs';

async function fetchVideos() {
  const res = await fetch("https://www.youtube.com/@IglesiaKingdom/videos");
  const html = await res.text();
  
  const match = html.match(/var ytInitialData = (\{.*?\});/);
  if (!match) {
    console.log("No match found for ytInitialData");
    return;
  }
  
  const parsed = JSON.parse(match[1]);
  const channelId = parsed.metadata?.channelMetadataRenderer?.externalId;
  console.log("Channel ID:", channelId);
}

fetchVideos();
