# Roma Events — June 2026

Live monthly event calendar for Rome. Anyone with the URL can view the full program. Updated live via Claude AI.

**Static cost:** Free (client-side cached). **API cost:** ~$0.01–0.05/month (Haiku 4.5, cached 1 call/day).

---

## Setup (5 minutes)

### 1. Create GitHub repo

```bash
git init roma-events
cd roma-events
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/roma-events.git
git push -u origin main
```

### 2. Create Vercel account & deploy

- Go to **vercel.com** → Sign up (free)
- Click **"Add New Project"**
- Select your `roma-events` repo
- Click **"Import"**

### 3. Add Anthropic API key

In Vercel dashboard:
- Go to your project → **Settings** → **Environment Variables**
- Add:
  - **Name:** `ANTHROPIC_API_KEY`
  - **Value:** [Your API key from console.anthropic.com](https://console.anthropic.com/account/keys)
- Click **"Save"**
- Vercel auto-redeploys

### 4. Done

Your site is live at `https://YOUR-PROJECT.vercel.app` or your custom domain.

Share the URL — anyone can view events. **Your API key is never exposed** (serverless function proxies all requests).

---

## How it works

1. **User opens URL** → loads `index.html`
2. **Browser caches results** in localStorage (24 hours)
3. **If cache expired**, calls `/api/search` serverless function
4. **Vercel function** calls Claude Haiku 4.5 with a structured prompt
5. **Claude returns JSON** with 30+ events, structured & linked
6. **Browser renders** cards, filterable by category

---

## Customization

### Change month/location
Edit `api/search.js` line ~30 (the prompt):
```javascript
const prompt = `You are a Rome events curator. Return ONLY valid JSON with **JULY 2026** events...`
```

### Cache duration
Edit `index.html` line ~98:
```javascript
const CACHE_DURATION = 24 * 60 * 60 * 1000; // Change to 7 days, etc.
```

### Categories
Add/remove categories in `index.html` line ~155:
```javascript
const categories = {
  music: { label: 'Music & concerts', dot: 'dot-music' },
  // Add more...
};
```

---

## Cost breakdown

- **Vercel:** Free (serverless function, 100GB/month data)
- **Anthropic API:** ~$0.01–0.05/month
  - 1 API call/day (when cache expires)
  - Haiku 4.5: ~$0.80 per million input tokens, $2.40 per million output tokens
  - ~1,000 tokens in → ~500 tokens out ≈ $0.001 per call
  - 30 calls/month ≈ $0.03

---

## Upgrade to persistent server-side caching (optional)

If you want to reduce API calls across all users:

### Option A: Vercel KV (paid, $5/month)
```javascript
// In api/search.js
import { kv } from '@vercel/kv';

const cached = await kv.get('roma_events_june_2026');
if (cached) return cached;
// ... fetch from API, then:
await kv.set('roma_events_june_2026', data, { ex: 86400 });
```

### Option B: Supabase (free tier)
Create a Postgres table, store events + timestamp, query on each request.

### Option C: GitHub repo cache
The function writes `cache.json` back to the repo via GitHub API (requires GitHub token in env).

---

## Troubleshooting

### "Failed to load events"
- Check Vercel logs: `vercel logs --tail`
- Verify `ANTHROPIC_API_KEY` is set in Vercel dashboard
- API key must have no extra spaces

### Very slow first load
- First load (no cache) hits API. Subsequent reloads use 24-hour cache.
- If consistently slow, check Vercel function logs.

### "Method not allowed"
- Browser caching old version. Hard refresh (`Cmd+Shift+R` / `Ctrl+Shift+R`)

---

## License

Public domain. Use freely, modify, share.
