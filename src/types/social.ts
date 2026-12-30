export type Visibility = "PUBLIC" | "FRIENDS" | "PRIVATE";

export type MediaType = "IMAGE" | "VIDEO";

export type ReactionType = "LIKE" | "LOVE" | "HAHA" | "WOW" | "SAD" | "ANGRY";

export interface UserSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  isVerified?: boolean;
  isFriend?: boolean;
  isFollowing?: boolean;
  mutualFriends?: number;
}

export interface UserProfile extends UserSummary {
  bio: string;
  websiteUrl: string;
  coverUrl: string;
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  postsCount: number;
}

export interface MediaItem {
  id: string;
  url: string;
  type: MediaType;
  alt: string;
}

export interface CommentItem {
  id: string;
  author: UserSummary;
  body: string;
  createdAt: string;
  likesCount: number;
  replies?: CommentItem[];
}

export interface PostItem {
  id: string;
  author: UserSummary;
  caption: string;
  visibility: Visibility;
  media: MediaItem[];
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  userReaction: ReactionType | null;
  isBookmarked: boolean;
  comments: CommentItem[];
}

export interface StoryItem {
  id: string;
  author: UserSummary;
  mediaUrl: string;
  caption: string;
  viewsCount: number;
  expiresIn: string;
  isViewed: boolean;
}
