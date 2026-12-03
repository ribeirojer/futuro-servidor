import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { BlogPost } from '@/lib/blog'
import styles from './blog-card.module.css'

export type BlogCardPost = Pick<
  BlogPost,
  'slug' | 'title' | 'excerpt' | 'category' | 'readingMinutes' | 'publishedAt'
>

export function BlogCard({ post, index }: { post: BlogCardPost; index: number }) {
  return (
    <Link href={`/blog/${post.slug}`} className={styles.card}>
      <div className={styles.visual} data-category={post.category} aria-hidden="true">
        <span className={styles.visualTop}>Futuro Servidor · Conhecimento</span>
        <span className={styles.visualIndex}>{String(index + 1).padStart(2, '0')}</span>
        <span className={styles.visualLine} />
        <Image
          src="/brand/mark-dark.svg"
          alt=""
          width={92}
          height={92}
          className={styles.visualMark}
        />
        <span className={styles.visualFoot}>{post.category}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.meta}>
          <span className={styles.category}>{post.category}</span>
          <span>{post.readingMinutes} min de leitura</span>
        </span>
        <h3 className={styles.title}>{post.title}</h3>
        <p className={styles.excerpt}>{post.excerpt}</p>
        <span className={styles.foot}>
          Ler artigo <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
