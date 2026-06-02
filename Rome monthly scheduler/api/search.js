export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  try {
    const prompt = `You are a Rome events curator. Return ONLY valid JSON (no markdown, no extra text) with June 2026 events for Rome, categorized and linked.

Structure:
{
  "events": [
    {
      "name": "Event name",
      "date": "Date/time info",
      "venue": "Venue/location",
      "category": "music|art|theatre|cinema|heritage|social",
      "link": "Official URL or ticket site",
      "badges": [{"type": "free|ongoing|sold", "label": "Label"}]
    }
  ]
}

Include at least 30 major events across all categories. Real events only. Use actual URLs (TicketOne, official websites, museum sites, etc.). Badges: "free" = free entry, "ongoing" = exhibition continuing, "sold" = sold out.

Return ONLY the JSON object, nothing else.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4.5-20250226',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Anthropic API error:', error);
      return res.status(500).json({ error: 'Failed to fetch events from API' });
    }

    const data = await response.json();
    const content = data.content[0].text.trim();

    // Parse JSON response
    let events;
    try {
      const parsed = JSON.parse(content);
      events = parsed.events || [];
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr, 'Content:', content);
      return res.status(500).json({ error: 'Failed to parse event data' });
    }

    // Validate structure
    events = events.filter(e => 
      e.name && e.date && e.venue && e.category && e.link
    );

    res.status(200).json(events);
  } catch (err) {
    console.error('Handler error:', err);
    res.status(500).json({ error: err.message });
  }
}
