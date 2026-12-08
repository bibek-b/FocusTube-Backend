import { topicKeywords } from "../../config/constants";
import { ITopic } from "../../types/types";

export default function getTopicKeywords(topic: ITopic): string[] {
  return [
    topic.name,
    ...(topic.keywords || []),
    ...(topicKeywords[topic.id] || []),
  ];
}