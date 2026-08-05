import { FirestoreBaseRepository } from './base.repository';
import { BlogPost, CreateBlogDTO, UpdateBlogDTO } from '@/types/blog.types';
import { IBlogRepository } from '../blog.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';

export class FirestoreBlogRepository
  extends FirestoreBaseRepository<BlogPost, CreateBlogDTO, UpdateBlogDTO>
  implements IBlogRepository
{
  constructor() {
    super('blogs', 'blg');
  }

  async findBySlug(slug: string): Promise<BlogPost | null> {
    const all = await this.getAllRaw();
    const blog = all.find((b) => b.slug === slug);
    return blog || null;
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<BlogPost>> {
    let blogs = await this.getAllRaw();

    // Default sorting (by publishedAt if published, otherwise createdAt desc)
    blogs.sort((a, b) => {
      const dateA = new Date(a.publishedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.publishedAt || b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    const search = options.search?.toLowerCase();
    if (search) {
      blogs = blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(search) ||
          b.excerpt.toLowerCase().includes(search) ||
          b.authorName.toLowerCase().includes(search) ||
          (b.category && b.category.toLowerCase().includes(search))
      );
    }

    if (options.filter?.status) {
      blogs = blogs.filter((b) => b.status === options.filter?.status);
    }

    if (options.filter?.category) {
      blogs = blogs.filter((b) => b.category === options.filter?.category);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = blogs.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = blogs.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  override async create(data: CreateBlogDTO): Promise<BlogPost> {
    const slug =
      data.slug ||
      data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    const newBlog: CreateBlogDTO & { slug: string; status: string; publishedAt?: string } = {
      ...data,
      slug,
      status: data.status || 'DRAFT',
    };

    if (data.status === 'PUBLISHED') {
      newBlog.publishedAt = data.publishedAt || new Date().toISOString();
    }

    const created = await super.create(newBlog as any);
    return created;
  }

  override async update(id: string, data: UpdateBlogDTO): Promise<BlogPost | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const willBePublished = data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED';
    const updateData = {
      ...data,
      publishedAt: willBePublished
        ? new Date().toISOString()
        : data.publishedAt ?? existing.publishedAt,
    };

    const updated = await super.update(id, updateData);
    return updated;
  }

  async getStats(): Promise<{ total: number; published: number; draft: number; archived: number }> {
    const blogs = await this.getAllRaw();
    const total = blogs.length;
    const published = blogs.filter((b) => b.status === 'PUBLISHED').length;
    const draft = blogs.filter((b) => b.status === 'DRAFT').length;
    const archived = blogs.filter((b) => b.status === 'ARCHIVED').length;
    return { total, published, draft, archived };
  }
}
