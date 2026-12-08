import { ITopic } from "../../types/types";
import containsKeyword from "./containsKeyword";
import getTopicKeywords from "./getTopicKeywords";

export default  function isTopicQueryAllowed(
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