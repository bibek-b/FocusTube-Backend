import { env } from "../config/env";
import { ITopic, SearchResponse, VideoResult, VideosResponse } from "../types/types";
import { parseDuration, formatDuration } from "../utils/duration";
import getThumbnail from "../utils/youtube-service/getThumbnail";
import getTopicKeywords from "../utils/youtube-service/getTopicKeywords";
import isClearlyShort from "../utils/youtube-service/isClearlyShort";
import isVideoRelevant from "../utils/youtube-service/isVideoRelevant";

async function youtubeGet<T>(
  endpoint: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${endpoint}`);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  // API key is added only on the server.
  url.searchParams.set("key", env.youtubeApiKey);

  const response = await fetch(url);

  if (!response.ok) {
    // Do not log or expose the request URL because it contains the API key.
    throw new Error(
      `YouTube API request failed with status ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

export async function findBestVideo(
  topic: ITopic,
  query: string,
): Promise<VideoResult | null> {
  // First API call: find up to five relevant candidates.
  const searchResult = await youtubeGet<SearchResponse>("search", {
    part: "snippet",
    type: "video",
    q: `${topic.name} ${query}`,
    order: "relevance",
    maxResults: "5",
    videoEmbeddable: "true",
    videoDuration: "medium",
    safeSearch: "strict",
  });

  const candidateIds = [
    ...new Set(
      (searchResult.items || [])
        .map((item) => item.id?.videoId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  if (candidateIds.length === 0) {
    return null;
  }

  // Second API call: retrieve full video metadata.
  const videosResult = await youtubeGet<VideosResponse>("videos", {
    part: "snippet,contentDetails,status",
    id: candidateIds.join(","),
  });

  const videosById = new Map(
    (videosResult.items || []).map((video) => [video.id, video]),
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
