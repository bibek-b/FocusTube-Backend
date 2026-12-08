import { YouTubeVideo } from "../../types/types";

export default function isClearlyShort(video: YouTubeVideo): boolean {
  const title = video.snippet?.title || "";
  const description = video.snippet?.description || "";

  return /#shorts?\b|youtube\.com\/shorts\//i.test(
    `${title} ${description}`
  );
}