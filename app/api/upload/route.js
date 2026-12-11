import { sql, ensureSchema } from '../../../lib/db';
import { uploadVideo } from '../../../lib/google';
import { checkAdmin } from '../../../lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 300;

// POST { id, videoUrl, privacyStatus? } -> uploads a rendered MP4 for a draft to YouTube
export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;

  const { id, videoUrl, privacyStatus } = await request.json();
  await ensureSchema();
  const rows = await sql`SELECT * FROM videos WHERE id = ${id}`;
  const v = rows[0];
  if (!v) return Response.json({ error: 'not found' }, { status: 404 });

  try {
    const youtubeId = await uploadVideo({
      videoUrl,
      title: v.title,
      description: v.description,
      tags: (v.tags || '').split(',').filter(Boolean),
      privacyStatus: privacyStatus || 'private',
    });
    await sql`UPDATE videos SET status = 'uploaded', youtube_id = ${youtubeId}, video_url = ${videoUrl} WHERE id = ${id}`;
    return Response.json({ youtube_id: youtubeId });
  } catch (e) {
    await sql`UPDATE videos SET status = 'failed' WHERE id = ${id}`;
    return Response.json({ error: e.message }, { status: 500 });
  }
}
