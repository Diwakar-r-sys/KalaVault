export function extractYouTubeId(rawUrl: string): string | null {
  const url = rawUrl.trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const segments = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = segments.findIndex((s) =>
        ['shorts', 'embed', 'live', 'v'].includes(s.toLowerCase())
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        const candidate = segments[markerIdx + 1];
        if (/^[a-zA-Z0-9_-]{11}$/.test(candidate)) return candidate;
      }
    }
  } catch {
    // Fallback regex for malformed/partial URLs
  }

  const fallback = url.match(
    /(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return fallback?.[1] || null;
}

export function isYouTubeShortsUrl(rawUrl: string): boolean {
  return /youtube\.com\/shorts\//i.test(rawUrl.trim());
}

export function getYouTubeThumbnailUrl(
  rawUrl: string,
  quality: 'maxresdefault' | 'hqdefault' | 'sddefault' = 'hqdefault'
): string | null {
  const id = extractYouTubeId(rawUrl);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

export function getYouTubeEmbedUrl(rawUrl: string, autoplay = true): string | null {
  const id = extractYouTubeId(rawUrl);
  if (!id) return null;
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function isDirectVideoUrl(rawUrl: string): boolean {
  const clean = rawUrl.trim().split('?')[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogg)$/.test(clean);
}

export function getDownloadUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return '#';

  // Convert standard Google Drive file share URL into a direct download URL
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveFileMatch[1]}`;
  }

  const driveOpenMatch = url.match(/drive\.google\.com\/open\?.*id=([a-zA-Z0-9_-]+)/i);
  if (driveOpenMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveOpenMatch[1]}`;
  }

  return url;
}

export function isValidHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 8 || trimmed.length > 1000) return false;
  return /^https?:\/\/.+/i.test(trimmed);
}
