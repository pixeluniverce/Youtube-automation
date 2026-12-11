'use client';
import { useState } from 'react';

export default function Home() {
  const [key, setKey] = useState('');
  const [topic, setTopic] = useState('');
  const [log, setLog] = useState('');

  const headers = { 'Content-Type': 'application/json', 'x-admin-key': key };

  async function generate() {
    setLog('Script બની રહી છે...');
    const r = await fetch('/api/generate', { method: 'POST', headers, body: JSON.stringify({ topic }) });
    setLog(JSON.stringify(await r.json(), null, 2));
  }

  async function monitor() {
    const r = await fetch('/api/monitor', { headers: { 'x-admin-key': key } });
    setLog(JSON.stringify(await r.json(), null, 2));
  }

  const box = { width: '100%', padding: 10, marginBottom: 12, background: '#1b1b22', color: '#eee', border: '1px solid #333', borderRadius: 8 };
  const btn = { padding: '10px 16px', background: '#e11d48', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', marginRight: 8 };

  return (
    <>
      <h1>YouTube Automation</h1>
      <input style={box} type="password" placeholder="ADMIN_KEY" value={key} onChange={(e) => setKey(e.target.value)} />
      <input style={box} placeholder="Video topic (e.g. 5 AI tools for students)" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <button style={btn} onClick={generate}>Script બનાવો</button>
      <button style={btn} onClick={monitor}>ચેનલ સ્ટેટ્સ જુઓ</button>
      <pre style={{ ...box, whiteSpace: 'pre-wrap', minHeight: 200 }}>{log}</pre>
    </>
  );
}
