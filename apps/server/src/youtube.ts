/**
 * NFL highlight videos from YouTube. Two sources:
 * - the channel's public RSS feed (no key): only the 15 newest uploads, so it is polled often;
 * - with YOUTUBE_API_KEY, the channel's uploads playlist via the Data API (1 quota unit per 50
 *   videos), which reaches back through the whole season.
 */
import { NFL_CHANNEL_ID, NFL_UPLOADS_PLAYLIST } from '@ygg-nfl/shared';
import { block, spend } from './quota';

export interface Upload {
  videoId: string;
  title: string;
  published: string;
}

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export async function feed(): Promise<Upload[]> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${NFL_CHANNEL_ID}`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`YouTube feed ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, e]) => ({
      videoId: /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e!)?.[1] ?? '',
      title: decode(/<title>([^<]*)<\/title>/.exec(e!)?.[1] ?? ''),
      published: /<published>([^<]+)<\/published>/.exec(e!)?.[1] ?? '',
    }))
    .filter((u) => u.videoId);
}

/** One page (50) of the uploads playlist, newest first. */
export async function uploadsPage(key: string, pageToken?: string): Promise<{ items: Upload[]; next: string | null }> {
  const q = new URLSearchParams({ part: 'snippet', maxResults: '50', playlistId: NFL_UPLOADS_PLAYLIST, key });
  if (pageToken) q.set('pageToken', pageToken);
  spend(1); // playlistItems.list costs 1 unit per call
  const res = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${q}`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 403 && /quotaExceeded|dailyLimitExceeded|rateLimitExceeded/.test(body)) block();
    // Never echo the request URL: it carries the key.
    throw new Error(`YouTube API ${res.status}: ${/"message":\s*"([^"]+)"/.exec(body)?.[1] ?? 'request failed'}`);
  }
  const data = (await res.json()) as {
    nextPageToken?: string;
    items?: { snippet?: { title?: string; publishedAt?: string; resourceId?: { videoId?: string } } }[];
  };
  return {
    items: (data.items ?? [])
      .map((i) => ({ videoId: i.snippet?.resourceId?.videoId ?? '', title: i.snippet?.title ?? '', published: i.snippet?.publishedAt ?? '' }))
      .filter((u) => u.videoId),
    next: data.nextPageToken ?? null,
  };
}
