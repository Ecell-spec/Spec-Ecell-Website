export type BlogStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  authorName: string;
  authorRole?: string;
  readTime: string;
  coverImage?: string;
  tags: string[];
  status: BlogStatus;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlogDTO {
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  authorName?: string;
  authorRole?: string;
  readTime?: string;
  coverImage?: string;
  tags?: string[];
  status?: BlogStatus;
  publishedAt?: string;
}

export interface UpdateBlogDTO {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  authorName?: string;
  authorRole?: string;
  readTime?: string;
  coverImage?: string;
  tags?: string[];
  status?: BlogStatus;
  publishedAt?: string;
}
