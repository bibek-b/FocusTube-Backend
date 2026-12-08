
export const DAILY_SEARCH_LIMIT = 3;


export // Default keywords for our predefined topics.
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

export const topics = [
  {
    id: "guitar",
    name: "Guitar",
    category: "Music",
    enabled: true,
  },
  {
    id: "music-theory",
    name: "Music Theory",
    category: "Music",
    enabled: true,
  },
//   {
//     id: "music-production",
//     name: "Music Production",
//     category: "Music",
//     enabled: false,
//   },
//   {
//     id: "mathematics",
//     name: "Mathematics",
//     category: "Education",
//     enabled: true,
//   },
  {
    id: "science",
    name: "Science",
    category: "Education",
    enabled: true,
  },
  {
    id: "programming",
    name: "Programming",
    category: "Education",
    enabled: true,
  },
  {
    id: "software-engineering",
    name: "Software Engineering",
    category: "Technology",
    enabled: true,
  },
//   {
//     id: "system-design",
//     name: "System Design",
//     category: "Technology",
//     enabled: false,
//   },
];
