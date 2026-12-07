// Shared TypeScript types for ORANGE database roles, profiles, clubs, and posts.

export type Role = "student" | "club_admin" | "faculty" | "admin";

export type PostVisibility = "home" | "club" | "both";

export type PostCategory =
  | "official"
  | "research"
  | "project"
  | "creative"
  | "campus"
  | "fun";

export type PostStatus = "live" | "hidden" | "removed" | "retracted";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  bio: string;
  interests: string[];
  avatar_url: string | null;
  last_seen_official_at: string;
  rules_accepted_at: string | null;
  created_at: string;
}

export interface PostAuthorSummary {
  id: string;
  full_name: string;
  role: Role;
  avatar_url: string | null;
}

export interface PostClubSummary {
  id: string;
  name: string;
  slug: string;
  emoji: string;
}

export interface PostWithRelations {
  id: string;
  author_id: string;
  club_id: string | null;
  visibility: PostVisibility;
  as_club: boolean;
  category: PostCategory;
  title: string;
  body: string;
  image_url: string | null;
  link_url: string | null;
  is_official: boolean;
  is_pinned: boolean;
  status: PostStatus;
  like_count: number;
  viewer_has_liked: boolean;
  created_at: string;
  author: PostAuthorSummary | null;
  club: PostClubSummary | null;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string;
  year: number;
  category: string;
  summary: string;
  link_url: string;
  created_by: string;
  created_at: string;
}

export interface ClubListItem extends PostClubSummary {
  description: string;
  tagline: string;
  image_url: string | null;
  text_color: string;
  created_at: string;
}

export interface ClubWithAdmins extends ClubListItem {
  admins: Array<{ id: string; full_name: string; avatar_url: string | null }>;
}
