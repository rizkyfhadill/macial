export type PlatformId =
  | "facebook"
  | "instagram"
  | "x"
  | "threads"
  | "pinterest"
  | "tiktok"
  | "linkedin"
  | "youtube";

export interface Platform {
  id: PlatformId;
  name: string;
  color: string;
  bgColor: string;
  charLimit: number;
  gradient: string;
}

export const PLATFORMS: Platform[] = [
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    bgColor: "#E7F0FF",
    charLimit: 63206,
    gradient: "from-[#1877F2] to-[#0A52C7]",
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "#E4405F",
    bgColor: "#FFEEF2",
    charLimit: 2200,
    gradient: "from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
  },
  {
    id: "x",
    name: "X (Twitter)",
    color: "#000000",
    bgColor: "#F3F4F6",
    charLimit: 280,
    gradient: "from-gray-800 to-black",
  },
  {
    id: "threads",
    name: "Threads",
    color: "#000000",
    bgColor: "#F3F4F6",
    charLimit: 500,
    gradient: "from-gray-900 to-black",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    color: "#BD081C",
    bgColor: "#FFEBED",
    charLimit: 500,
    gradient: "from-[#BD081C] to-[#8B0000]",
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#000000",
    bgColor: "#F3F4F6",
    charLimit: 2200,
    gradient: "from-[#25F4EE] via-black to-[#FE2C55]",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "#0A66C2",
    bgColor: "#E6F0FA",
    charLimit: 3000,
    gradient: "from-[#0A66C2] to-[#004182]",
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#FF0000",
    bgColor: "#FFEBEB",
    charLimit: 5000,
    gradient: "from-[#FF0000] to-[#CC0000]",
  },
];

export const PLATFORM_MAP: Record<PlatformId, Platform> = PLATFORMS.reduce(
  (acc, p) => ({ ...acc, [p.id]: p }),
  {} as Record<PlatformId, Platform>
);
