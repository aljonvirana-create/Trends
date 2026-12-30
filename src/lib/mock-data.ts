import type { PostItem, StoryItem, UserProfile, UserSummary } from "@/types/social";

export const CURRENT_USER: UserProfile = {
  id: "u-me",
  username: "aljon.dev",
  displayName: "Aljon Reyes",
  bio: "Building Trends — sharing posts, photos, and clean UI experiments. Coffee & TypeScript.",
  websiteUrl: "https://trends.local",
  avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&q=80",
  coverUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80",
  isVerified: true,
  followersCount: 1280,
  followingCount: 342,
  friendsCount: 184,
  postsCount: 28,
};

export const SUGGESTED_USERS: UserSummary[] = [
  {
    id: "u-1",
    username: "maya.lens",
    displayName: "Maya Santos",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    isVerified: true,
    isFriend: true,
    isFollowing: true,
    mutualFriends: 12,
  },
  {
    id: "u-2",
    username: "marco.ui",
    displayName: "Marco Villanueva",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    isFriend: false,
    isFollowing: false,
    mutualFriends: 6,
  },
  {
    id: "u-3",
    username: "lena.notes",
    displayName: "Lena Cruz",
    avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
    isFriend: true,
    isFollowing: true,
    mutualFriends: 19,
  },
  {
    id: "u-4",
    username: "dev.kai",
    displayName: "Kai Mendoza",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
    isFriend: false,
    isFollowing: false,
    mutualFriends: 3,
  },
];

export const INITIAL_STORIES: StoryItem[] = [
  {
    id: "s-1",
    author: SUGGESTED_USERS[0],
    mediaUrl: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
    caption: "Golden hour walk before editing tonight.",
    viewsCount: 142,
    expiresIn: "18h",
    isViewed: false,
  },
  {
    id: "s-2",
    author: SUGGESTED_USERS[2],
    mediaUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    caption: "Morning pour-over & design notes.",
    viewsCount: 89,
    expiresIn: "11h",
    isViewed: false,
  },
  {
    id: "s-3",
    author: SUGGESTED_USERS[1],
    mediaUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    caption: "Dark mode grid tests looking crisp.",
    viewsCount: 215,
    expiresIn: "6h",
    isViewed: true,
  },
  {
    id: "s-4",
    author: SUGGESTED_USERS[3],
    mediaUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    caption: "Weekend recharge by the coast.",
    viewsCount: 304,
    expiresIn: "3h",
    isViewed: false,
  },
];

export const INITIAL_POSTS: PostItem[] = [
  {
    id: "p-1",
    author: SUGGESTED_USERS[0],
    caption:
      "Chasing soft light along the ridge this morning. Trying out the new #Trends carousel view — let me know which frame you prefer! cc @aljon.dev",
    visibility: "PUBLIC",
    media: [
      {
        id: "m-1a",
        url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
        type: "IMAGE",
        alt: "Misty mountain ridge at sunrise",
      },
      {
        id: "m-1b",
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
        type: "IMAGE",
        alt: "Sunlight streaming through forest trees",
      },
    ],
    createdAt: "2h ago",
    likesCount: 124,
    commentsCount: 2,
    sharesCount: 9,
    userReaction: "LOVE",
    isBookmarked: true,
    comments: [
      {
        id: "c-1",
        author: SUGGESTED_USERS[2],
        body: "Frame 1 is unreal! That mist layer is perfection.",
        createdAt: "1h ago",
        likesCount: 8,
        replies: [
          {
            id: "c-1r",
            author: SUGGESTED_USERS[0],
            body: "Thank you @lena.notes! Totally worth waking up at 5am.",
            createdAt: "42m ago",
            likesCount: 3,
          },
        ],
      },
    ],
  },
  {
    id: "p-2",
    author: SUGGESTED_USERS[2],
    caption:
      "Quick note on designing feeds that feel calm: generous spacing, readable typography, and instant optimistic reactions make a huge difference. #UIUX #WebDev",
    visibility: "FRIENDS",
    media: [],
    createdAt: "5h ago",
    likesCount: 68,
    commentsCount: 1,
    sharesCount: 14,
    userReaction: null,
    isBookmarked: false,
    comments: [
      {
        id: "c-2",
        author: CURRENT_USER,
        body: "100% agree. Adding skeleton loaders and dark mode next!",
        createdAt: "4h ago",
        likesCount: 11,
      },
    ],
  },
  {
    id: "p-3",
    author: SUGGESTED_USERS[1],
    caption: "Workspace check. Simple desk, fewer distractions, shipping faster. #Setup #Focus",
    visibility: "PUBLIC",
    media: [
      {
        id: "m-3a",
        url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        type: "IMAGE",
        alt: "Minimalist laptop coding workspace",
      },
    ],
    createdAt: "1d ago",
    likesCount: 203,
    commentsCount: 0,
    sharesCount: 21,
    userReaction: "LIKE",
    isBookmarked: false,
    comments: [],
  },
];
