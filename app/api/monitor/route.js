import { sql, ensureSchema } from '../../../lib/db';
import { channelStats } from '../../../lib/google';
import { checkAdmin } from '../../../lib/auth';

export const runtime = 'nodejs';

// GET -> records current channel stats and returns the history
export async function GET(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;

  await ensureSchema();
  const s = await channelStats();
  await sql`INSERT INTO channel_stats (subscribers, views, video_count)
            VALUES (${s.subscribers}, ${s.views}, ${s.video_count})`;
  const history = await sql`SELECT * FROM channel_stats ORDER BY recorded_at DESC LIMIT 30`;
  return Response.json({ current: s, history });
}
