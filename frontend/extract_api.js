import fs from 'fs';

async function fetchAll() {
  let allVideos = [];
  let pageToken = '';
  
  while (true) {
    const url = `https://yt.lemnoslife.com/playlistItems?part=snippet&maxResults=50&playlistId=UUvfwbYtS6vzCEsE7rtwJfuA${pageToken ? '&pageToken=' + pageToken : ''}`;
    const res = await fetch(url);
    if (!res.ok) break;
    const data = await res.json();
    
    if (!data.items || data.items.length === 0) break;
    
    for (const item of data.items) {
      allVideos.push({
        title: item.snippet.title,
        videoId: item.snippet.resourceId.videoId
      });
    }
    
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  
  fs.writeFileSync('all_videos2.json', JSON.stringify(allVideos, null, 2));
  console.log("Fetched " + allVideos.length + " videos");
}

fetchAll();
