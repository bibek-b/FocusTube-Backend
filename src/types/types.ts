export interface IUsage {
  topicId: string;
  date: string;
  used: number;
}

export  interface ITopic {
  id: string;
  name: string;
  category: string;
  enabled: boolean;
  keywords?: string[];
}

export interface SearchResponse {
  items?: {
    id?: {
      videoId?: string;
    };
  }[];
}

export interface YouTubeVideo {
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

export interface VideosResponse {
  items?: YouTubeVideo[];
}

export interface VideoResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration: string;
}
