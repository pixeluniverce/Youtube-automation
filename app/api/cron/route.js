import { sql, ensureSchema } from '../../../lib/db';
import { channelStats } from '../../../lib/google';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Called daily by Vercel Cron (see vercel.json). Records channel stats.
export async function GET(request) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await ensureSchema();
  const s = await channelStats();
  await sql`INSERT INTO channel_stats (subscribers, views, video_count)
            VALUES (${s.subscribers}, ${s.views}, ${s.video_count})`;
  return Response.json({ ok: true, ...s });
}
