export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  bio?: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  likes: number;
  commentsCount: number;
}

export interface Comment {
  id: string;
  postId: string;
  postTitle?: string; // used for profile comments history
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  type: 'post_created' | 'comment_created' | 'user_registered' | 'post_deleted' | 'comment_deleted';
  details: string;
  createdAt: string;
}

export interface DashboardStats {
  totalPosts: number;
  totalComments: number;
  totalUsers: number;
  recentActivity: ActivityLog[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
