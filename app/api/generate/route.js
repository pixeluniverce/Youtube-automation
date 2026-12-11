import { sql, ensureSchema } from '../../../lib/db';
import { generateScript } from '../../../lib/ai';
import { checkAdmin } from '../../../lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 60;

// POST { topic } -> creates a draft video script in the database
export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;

  const { topic } = await request.json();
  if (!topic) return Response.json({ error: 'topic required' }, { status: 400 });

  await ensureSchema();
  const g = await generateScript(topic);
  const tags = Array.isArray(g.tags) ? g.tags.join(',') : '';
  const rows = await sql`
    INSERT INTO videos (topic, title, script, description, tags, status)
    VALUES (${topic}, ${g.title}, ${g.script}, ${g.description}, ${tags}, 'draft')
    RETURNING *`;
  return Response.json(rows[0]);
}
