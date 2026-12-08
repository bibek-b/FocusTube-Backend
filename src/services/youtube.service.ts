
import { env } from "../config/env";
import { ITopic } from "../models/Topic";
import { parseDuration, formatDuration } from "../utils/duration";

interface SearchResponse {
  items?: {
    id?: {
      videoId?: string;
    };
  }[];
}

interface YouTubeVideo {
  id: string;

  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    liveBroadcastContent?: string;

    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };

  contentDetails?: {
    duration?: string;
  };

  status?: {
    embeddable?: boolean;
  };
}

interface VideosResponse {
  items?: YouTubeVideo[];
}

export interface VideoResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration: string;
}

// Default keywords for our predefined topics.
// Add more terms here as you discover useful search queries.
const topicKeywords: Record<string, string[]> = {
  guitar: [
    "guitar",
    "fingerstyle",
    "chords",
    "strumming",
    "fret",
    "scales",
    "guitar lesson",
  ],

  "music-theory": [
    "theory",
    "harmony",
    "melody",
    "rhythm",
    "scales",
    "chord progression",
    "intervals",
    "ear training",
  ],

  "music-production": [
    "production",
    "mixing",
    "mastering",
    "recording",
    "daw",
    "audio engineering",
    "music arrangement",
  ],

  mathematics: [
    "mathematics",
    "math",
    "algebra",
    "calculus",
    "geometry",
    "statistics",
    "probability",
    "arithmetic",
  ],

  science: [
    "science",
    "physics",
    "chemistry",
    "biology",
    "astronomy",
    "scientific",
    "photosynthesis",
  ],

  programming: [
    "programming",
    "coding",
    "code",
    "flutter",
    "dart",
    "javascript",
    "python",
    "java",
    "api",
    "backend",
    "frontend",
    "algorithms",
  ],

  "software-engineering": [
    "software engineering",
    "software architecture",
    "testing",
    "clean code",
    "design patterns",
    "ci cd",
    "development",
    "refactoring",
  ],

  "system-design": [
    "system design",
    "distributed systems",
    "scalability",
    "load balancing",
    "caching",
    "microservices",
    "database architecture",
    "high availability",
  ],
};

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = normalizeText(text);
  const normalizedKeyword = normalizeText(keyword);

  return ` ${normalizedText} `.includes(
    ` ${normalizedKeyword} `
  );
}

function getTopicKeywords(topic: ITopic): string[] {
  return [
    topic.name,
    ...(topic.keywords || []),
    ...(topicKeywords[topic.id] || []),
  ];
}
export function isTopicQueryAllowed(
  topic: ITopic,
  query: string
): boolean {
  // Explicit rule requested for the Flutter frontend test.
  // Any query containing "movie" is rejected.
  if (/\bmovies?\b/i.test(query)) {
    return false;
  }

  const keywords = getTopicKeywords(topic);

  return keywords.some((keyword) =>
    containsKeyword(query, keyword)
  );
}

function isVideoRelevant(
  video: YouTubeVideo,
  keywords: string[]
): boolean {
  const title = video.snippet?.title || "";
  const description = video.snippet?.description || "";

  const videoText = `${title} ${description}`;

  return keywords.some((keyword) =>
    containsKeyword(videoText, keyword)
  );
}

function isClearlyShort(video: YouTubeVideo): boolean {
  const title = video.snippet?.title || "";
  const description = video.snippet?.description || "";

  return /#shorts?\b|youtube\.com\/shorts\//i.test(
    `${title} ${description}`
  );
}

function getThumbnail(video: YouTubeVideo): string {
  const thumbnails = video.snippet?.thumbnails;

  const url =
    thumbnails?.high?.url ||
    thumbnails?.medium?.url ||
    thumbnails?.default?.url;

  if (url?.startsWith("https://")) {
    return url;
  }

  return `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
}

async function youtubeGet<T>(
  endpoint: string,
  params: Record<string, string>
): Promise<T> {
  const url = new URL(
    `https://www.googleapis.com/youtube/v3/${endpoint}`
  );

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  // API key is added only on the server.
  url.searchParams.set("key", env.youtubeApiKey);

  const response = await fetch(url);

  if (!response.ok) {
    // Do not log or expose the request URL because it contains the API key.
    throw new Error(
      `YouTube API request failed with status ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export async function findBestVideo(
  topic: ITopic,
  query: string
): Promise<VideoResult | null> {
  // First API call: find up to five relevant candidates.
  const searchResult = await youtubeGet<SearchResponse>(
    "search",
    {
      part: "snippet",
      type: "video",
      q: `${topic.name} ${query}`,
      order: "relevance",
      maxResults: "5",
      videoEmbeddable: "true",
      videoDuration: "medium",
      safeSearch: "strict",
    }
  );

  const candidateIds = [
    ...new Set(
      (searchResult.items || [])
        .map((item) => item.id?.videoId)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  if (candidateIds.length === 0) {
    return null;
  }

  // Second API call: retrieve full video metadata.
  const videosResult = await youtubeGet<VideosResponse>(
    "videos",
    {
      part: "snippet,contentDetails,status",
      id: candidateIds.join(","),
    }
  );

  const videosById = new Map(
    (videosResult.items || []).map((video) => [
      video.id,
      video,
    ])
  );

  const keywords = getTopicKeywords(topic);

  // Preserve YouTube's original relevance ordering.
  for (const videoId of candidateIds) {
    const video = videosById.get(videoId);

    if (!video) continue;

    const title = video.snippet?.title;
    const channelTitle = video.snippet?.channelTitle;
    const isoDuration = video.contentDetails?.duration;

    // Reject videos that cannot be embedded.
    if (video.status?.embeddable !== true) continue;

    // Reject active streams and upcoming premieres.
    if (
      video.snippet?.liveBroadcastContent === "live" ||
      video.snippet?.liveBroadcastContent === "upcoming"
    ) {
      continue;
    }

    // Reject videos without valid duration metadata.
    if (!isoDuration) continue;

    const seconds = parseDuration(isoDuration);

    if (seconds === null) continue;

    // Shorts can be up to 3 minutes.
    if (seconds <= 180) continue;

    if (isClearlyShort(video)) continue;

    // Reject videos unrelated to the selected topic.
    if (!isVideoRelevant(video, keywords)) continue;

    if (!title || !channelTitle) continue;

    return {
      videoId: video.id,
      title,
      channelTitle,
      thumbnailUrl: getThumbnail(video),
      duration: formatDuration(seconds),
    };
  }

  return null;
}
