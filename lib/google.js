import { google } from 'googleapis';
import { Readable } from 'stream';

export function youtubeClient() {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return google.youtube({ version: 'v3', auth });
}

// Uploads a video from a public URL (e.g. Vercel Blob or any hosted MP4)
export async function uploadVideo({ videoUrl, title, description, tags, privacyStatus = 'private' }) {
  const yt = youtubeClient();
  const res = await fetch(videoUrl);
  if (!res.ok) throw new Error(`Video download failed: ${res.status}`);
  const body = Readable.fromWeb(res.body);

  const { data } = await yt.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: { title: title.slice(0, 100), description, tags, categoryId: '27' },
      status: { privacyStatus, selfDeclaredMadeForKids: false },
    },
    media: { body },
  });
  return data.id;
}

export async function channelStats() {
  const yt = youtubeClient();
  const { data } = await yt.channels.list({ part: ['statistics'], mine: true });
  const s = data.items?.[0]?.statistics || {};
  return {
    subscribers: Number(s.subscriberCount || 0),
    views: Number(s.viewCount || 0),
    video_count: Number(s.videoCount || 0),
  };
}
