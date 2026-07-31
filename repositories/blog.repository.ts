import { BlogPost, CreateBlogDTO, UpdateBlogDTO } from '@/types/blog.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface IBlogRepository extends IBaseRepository<BlogPost, CreateBlogDTO, UpdateBlogDTO> {
  findBySlug(slug: string): Promise<BlogPost | null>;
  getStats(): Promise<{ total: number; published: number; draft: number; archived: number }>;
}

const MOCK_BLOGS: BlogPost[] = [];


export class MockBlogRepository implements IBlogRepository {
  private blogs: BlogPost[] = [...MOCK_BLOGS];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<BlogPost>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.blogs];

    if (search) {
      filtered = filtered.filter(
        (b) =>
          b.title.toLowerCase().includes(search) ||
          b.excerpt.toLowerCase().includes(search) ||
          b.authorName.toLowerCase().includes(search) ||
          (b.category && b.category.toLowerCase().includes(search))
      );
    }

    if (options.filter?.status) {
      filtered = filtered.filter((b) => b.status === options.filter?.status);
    }

    if (options.filter?.category) {
      filtered = filtered.filter((b) => b.category === options.filter?.category);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<BlogPost | null> {
    const blog = this.blogs.find((b) => b.id === id);
    return blog ? { ...blog } : null;
  }

  async findBySlug(slug: string): Promise<BlogPost | null> {
    const blog = this.blogs.find((b) => b.slug === slug);
    return blog ? { ...blog } : null;
  }

  async create(data: CreateBlogDTO): Promise<BlogPost> {
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newBlog: BlogPost = {
      id: `blg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      slug,
      excerpt: data.excerpt || '',
      content: data.content || '',
      category: data.category || 'Insights',
      authorName: data.authorName || 'E-Cell Team',
      authorRole: data.authorRole || 'Contributor',
      readTime: data.readTime || '5 min read',
      coverImage: data.coverImage,
      tags: data.tags || [],
      status: data.status || 'DRAFT',
      publishedAt: data.status === 'PUBLISHED' ? data.publishedAt || new Date().toISOString() : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };


    this.blogs.unshift(newBlog);
    return { ...newBlog };
  }

  async update(id: string, data: UpdateBlogDTO): Promise<BlogPost | null> {
    const index = this.blogs.findIndex((b) => b.id === id);
    if (index === -1) return null;

    const existing = this.blogs[index];
    const willBePublished = data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED';

    const updated: BlogPost = {
      ...existing,
      ...data,
      publishedAt: willBePublished
        ? new Date().toISOString()
        : data.publishedAt ?? existing.publishedAt,
      updatedAt: new Date().toISOString(),
    };

    this.blogs[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.blogs.length;
    this.blogs = this.blogs.filter((b) => b.id !== id);
    return this.blogs.length < initialLength;
  }

  async getStats(): Promise<{ total: number; published: number; draft: number; archived: number }> {
    const total = this.blogs.length;
    const published = this.blogs.filter((b) => b.status === 'PUBLISHED').length;
    const draft = this.blogs.filter((b) => b.status === 'DRAFT').length;
    const archived = this.blogs.filter((b) => b.status === 'ARCHIVED').length;
    return { total, published, draft, archived };
  }
}
