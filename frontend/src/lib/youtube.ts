// src/lib/youtube.ts

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
}

export interface YouTubeResponse {
  videos: YouTubeVideo[];
  nextPageToken?: string;
}

const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * 1. Helper para obtener el ID oficial del canal usando el handle (@IglesiaKingdom)
 */
export async function getChannelIdByHandle(handle: string): Promise<string> {
  if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'MI_API_KEY_REAL') {
    throw new Error('API Key de YouTube no configurada en .env.local');
  }

  const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;

  try {
    const response = await fetch(
      `${BASE_URL}/channels?part=id&forHandle=${cleanHandle}&key=${YOUTUBE_API_KEY}`
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Error de YouTube API (${response.status}): ${errorData.error?.message}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      throw new Error(`No se encontró ningún canal asociado al handle: ${cleanHandle}`);
    }

    return data.items[0].id;
  } catch (error) {
    console.error('Error en getChannelIdByHandle:', error);
    throw error;
  }
}

/**
 * 2. Obtiene los videos del canal con soporte de paginación (nextPageToken).
 */
export async function getLatestChannelVideos(
  handle: string, 
  maxResults: number = 12, 
  pageToken?: string
): Promise<YouTubeResponse> {
  try {
    const channelId = await getChannelIdByHandle(handle);

    // Construccion de la URL con nextPageToken opcional
    let url = `${BASE_URL}/search?part=snippet&channelId=${channelId}&maxResults=${maxResults}&order=date&type=video&key=${YOUTUBE_API_KEY}`;
    if (pageToken) {
      url += `&pageToken=${pageToken}`;
    }

    const searchResponse = await fetch(url);

    if (!searchResponse.ok) {
      const errorData = await searchResponse.json();
      throw new Error(`Error al buscar videos: ${errorData.error?.message}`);
    }

    const searchData = await searchResponse.json();

    if (!searchData.items || searchData.items.length === 0) {
      return { videos: [] };
    }

    const videos: YouTubeVideo[] = searchData.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      publishedAt: item.snippet.publishedAt,
      thumbnailUrl: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url
    }));

    return {
      videos,
      nextPageToken: searchData.nextPageToken
    };
  } catch (error) {
    console.error('Error Crítico API YouTube:', error);
    throw error;
  }
}
