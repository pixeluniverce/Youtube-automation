# YT Auto — Vercel + Neon

Next.js app: Gemini થી સ્ક્રિપ્ટ/ટાઇટલ/ટૅગ બનાવે, Neon Postgres માં સાચવે, YouTube પર અપલોડ કરે, ચેનલ સ્ટેટ્સ મોનિટર કરે, અને Vercel Cron થી દરરોજ સ્ટેટ્સ રેકોર્ડ કરે.

> મહત્ત્વનું: Vercel serverless પર ffmpeg/વીડિયો રેન્ડરિંગ ચાલતું નથી. વીડિયો MP4 બહાર (જેમ કે Canva, CapCut, Creatomate, અથવા Vercel Blob પર upload કરેલી ફાઇલ) બનાવીને `videoUrl` તરીકે આપવો પડશે.

## સ્ટેપ 1: Neon database
1. https://neon.tech પર free account બનાવો → New Project.
2. Dashboard > **Connect** > connection string કોપી કરો (`postgres://...?sslmode=require`).
3. તેને `.env` માં `DATABASE_URL` માં મૂકો. ટેબલ્સ app પહેલી વાર ચાલે ત્યારે આપમેળે બને છે (`schema.sql` પણ છે).

## સ્ટેપ 2: Google / YouTube API
1. https://console.cloud.google.com → નવો project → **YouTube Data API v3** enable કરો.
2. OAuth consent screen (External, Test users માં તમારું Gmail ઉમેરો).
3. Credentials > Create > **OAuth client ID** > type: **Web application**. Redirect URI માં `https://developers.google.com/oauthplayground` ઉમેરો.
4. `GOOGLE_CLIENT_ID` અને `GOOGLE_CLIENT_SECRET` મેળવો.
5. https://developers.google.com/oauthplayground ખોલો → ⚙ > "Use your own OAuth credentials" માં ઉપરના બે મૂકો → Scope `https://www.googleapis.com/auth/youtube` અને `youtube.upload` પસંદ કરો → Authorize → Exchange → **Refresh token** કોપી કરીને `GOOGLE_REFRESH_TOKEN` માં મૂકો.

## સ્ટેપ 3: Gemini key
https://aistudio.google.com/apikey પરથી free key લઈ `GEMINI_API_KEY` માં મૂકો.

## સ્ટેપ 4: Local ચકાસણી
```powershell
cd yt-auto
copy .env.example .env.local
npm install
npm run dev
```
બ્રાઉઝરમાં http://localhost:3000 ખોલો.

## સ્ટેપ 5: GitHub પર મૂકો
```powershell
git init
git add .
git commit -m "Initial commit"
```
પછી GitHub.com પર નવો repo બનાવો અને push કરો (GitHub Desktop વાપરો તો સૌથી સરળ).
`.env.local` ક્યારેય commit ના કરો (`.gitignore` માં છે).

## સ્ટેપ 6: Vercel પર ડિપ્લોય (Direct upload / Import)
1. https://vercel.com → Sign up (free).
2. **Add New > Project** → GitHub repo import કરો, અથવા Vercel CLI થી સીધું upload:
```powershell
npm i -g vercel
cd yt-auto
vercel
```
3. Project Settings > **Environment Variables** માં `.env.example` ની બધી keys મૂકો: `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GEMINI_API_KEY`, `ADMIN_KEY`, `CRON_SECRET`.
4. **Deploy** પર ક્લિક કરો, પછી `vercel --prod`.
5. Vercel Cron (દરરોજ સવારે 6:00 UTC) `vercel.json` થી આપમેળે સેટ થાય છે.

## સ્ટેપ 7: ઉપયોગ
1. સાઇટ ખોલો → `ADMIN_KEY` નાખો → topic લખીને **Script બનાવો**.
2. તૈયાર MP4 નો public URL મેળવો (Vercel Blob / Google Drive direct link / અન્ય).
3. API થી અપલોડ (શરૂઆતમાં `private` રાખો):
```powershell
curl -X POST https://YOUR-APP.vercel.app/api/upload -H "Content-Type: application/json" -H "x-admin-key: YOUR_ADMIN_KEY" -d "{\"id\":1,\"videoUrl\":\"https://...mp4\",\"privacyStatus\":\"private\"}"
```
4. **ચેનલ મોનિટર** બટન અથવા `GET /api/monitor` ચેનલના subscribers/views દર્શાવે છે અને history સાચવે છે.

## નોંધ
- આ સંસ્કરણમાં વીડિયો રેન્ડરિંગ અને Shorts/thumbnail ઓટોમેશન નથી. તે આગલા તબક્કામાં external renderer (Creatomate/Shotstack, free tiers) સાથે જોડી શકાય.
- YouTube API દૈનિક quota મર્યાદિત છે; અપલોડ એક દિવસમાં થોડા જ કરો.
- `privacyStatus` ને પહેલા `private` રાખો, ચકાસણી પછી `public` કરો.
