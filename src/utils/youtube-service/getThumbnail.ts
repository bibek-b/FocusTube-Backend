import { YouTubeVideo } from "../../types/types";

export default function getThumbnail(video: YouTubeVideo): string {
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
