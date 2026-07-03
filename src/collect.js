import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CoffeeDigestBot/1.0)' },
});

const FEEDS = [
  { url: 'https://news.google.com/rss/search?q=specialty+coffee&hl=en-US&gl=US&ceid=US:en', source: 'Google News', tier: 'aggregator' },
  { url: 'https://news.google.com/rss/search?q=%EC%BB%A4%ED%94%BC&hl=ko&gl=KR&ceid=KR:ko', source: 'Google News KR', tier: 'aggregator' },
  { url: 'https://perfectdailygrind.com/feed/', source: 'Perfect Daily Grind', tier: 'trade' },
  { url: 'https://sprudge.com/feed', source: 'Sprudge', tier: 'trade' },
  { url: 'https://dailycoffeenews.com/feed/', source: 'Daily Coffee News', tier: 'trade' },
  { url: 'https://freshcup.com/feed/', source: 'Fresh Cup', tier: 'trade' },
  { url: 'https://www.gcrmag.com/feed/', source: 'Global Coffee Report', tier: 'trade' },
  { url: 'https://coffeegeek.com/feed/', source: 'CoffeeGeek', tier: 'trade' },
  { url: 'https://www.baristamagazine.com/feed/', source: 'Barista Magazine', tier: 'trade' },
  { url: 'https://beanscenemag.com.au/feed/', source: 'Bean Scene Magazine', tier: 'trade' },
];

const DAYS_BACK = 8;

export function normalizeTitleKey(title) {
  return (title || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '').slice(0, 60);
}

export function isWithinCutoff(isoDate, cutoff) {
  const ts = isoDate ? new Date(isoDate).getTime() : Date.now();
  return ts >= cutoff;
}

export function dedupe(items) {
  const seen = new Set();
  const unique = [];
  for (const it of items) {
    const key = normalizeTitleKey(it.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(it);
  }
  return unique;
}

export async function collectNews() {
  const cutoff = Date.now() - DAYS_BACK * 24 * 60 * 60 * 1000;
  const items = [];

  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      for (const entry of parsed.items || []) {
        if (!isWithinCutoff(entry.isoDate, cutoff)) continue;
        items.push({
          title: (entry.title || '').trim(),
          link: entry.link || '',
          source: feed.source,
          tier: feed.tier,
          snippet: (entry.contentSnippet || entry.content || '').slice(0, 300).trim(),
          date: entry.isoDate || '',
        });
      }
    } catch (err) {
      console.error(`[collect] feed failed: ${feed.source} — ${err.message}`);
    }
  }

  const unique = dedupe(items);
  console.log(`[collect] ${unique.length} unique stories from ${FEEDS.length} feeds`);
  return unique;
}
