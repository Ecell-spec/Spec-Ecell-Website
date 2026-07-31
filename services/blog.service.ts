import { IBlogRepository } from '@/repositories/blog.repository';
import { CreateBlogDTO, UpdateBlogDTO, BlogPost } from '@/types/blog.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError, ValidationError } from '@/lib/error-handler';

export class BlogService {
  constructor(private blogRepo: IBlogRepository) {}

  async getAllBlogs(options?: FindAllOptions): Promise<PaginatedResult<BlogPost>> {
    return this.blogRepo.findAll(options);
  }

  async getBlogById(id: string): Promise<BlogPost> {
    const blog = await this.blogRepo.findById(id);
    if (!blog) {
      throw new NotFoundError(`Blog post with ID '${id}' not found`);
    }
    return blog;
  }

  async createBlog(data: CreateBlogDTO): Promise<BlogPost> {
    if (data.slug) {
      const existing = await this.blogRepo.findBySlug(data.slug);
      if (existing) {
        throw new ValidationError(`Blog post with slug '${data.slug}' already exists`);
      }
    }
    return this.blogRepo.create(data);
  }

  async updateBlog(id: string, data: UpdateBlogDTO): Promise<BlogPost> {
    await this.getBlogById(id); // Throws 404 if not found
    const updated = await this.blogRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update blog '${id}'`);
    }
    return updated;
  }

  async deleteBlog(id: string): Promise<boolean> {
    await this.getBlogById(id); // Throws 404 if not found
    return this.blogRepo.delete(id);
  }

  async getBlogStats() {
    return this.blogRepo.getStats();
  }
}
