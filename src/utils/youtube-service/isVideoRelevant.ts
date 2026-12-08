import { YouTubeVideo } from "../../types/types";
import containsKeyword from "./containsKeyword";

export default function isVideoRelevant(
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