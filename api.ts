const API_URL = '/api';

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('blog_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data as T;
}

export const api = {
  // Auth endpoints
  login: (credentials: any) => request<any>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  register: (payload: any) => request<any>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  getMe: () => request<any>('/auth/me'),
  updateProfile: (profile: { name: string; bio: string }) => request<any>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  }),
  getUserProfile: (userId: string) => request<any>(`/users/${userId}/profile`),

  // Posts endpoints
  getPosts: (filters: { search?: string; category?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    const queryString = params.toString();
    return request<any[]>(`/posts${queryString ? `?${queryString}` : ''}`);
  },
  getPopularPosts: () => request<any[]>('/posts/popular'),
  getCategories: () => request<string[]>('/posts/categories'),
  getPost: (id: string) => request<any>(`/posts/${id}`),
  createPost: (post: any) => request<any>('/posts', {
    method: 'POST',
    body: JSON.stringify(post),
  }),
  updatePost: (id: string, post: any) => request<any>(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(post),
  }),
  deletePost: (id: string) => request<any>(`/posts/${id}`, {
    method: 'DELETE',
  }),
  likePost: (id: string) => request<any>(`/posts/${id}/like`, {
    method: 'POST',
  }),

  // Comments endpoints
  getComments: (postId: string) => request<any[]>(`/posts/${postId}/comments`),
  addComment: (postId: string, content: string) => request<any>(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  }),
  updateComment: (commentId: string, content: string) => request<any>(`/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  }),
  deleteComment: (commentId: string) => request<any>(`/comments/${commentId}`, {
    method: 'DELETE',
  }),

  // Dashboard & Admin
  getStats: () => request<any>('/dashboard/stats'),
  getAdminUsers: () => request<any[]>('/admin/users'),
  deleteUserByAdmin: (id: string) => request<any>(`/admin/users/${id}`, {
    method: 'DELETE',
  }),
};
