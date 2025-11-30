/*
  # Create Blog Posts Table

  1. New Tables
    - `blog_posts`
      - `id` (uuid, primary key) - Unique identifier for each post
      - `slug` (text, unique) - URL-friendly slug for SEO
      - `title` (text) - Blog post title
      - `meta_description` (text) - SEO meta description
      - `author` (text) - Post author name
      - `content` (text) - Full blog post content in markdown/HTML
      - `excerpt` (text) - Short preview text
      - `featured_image` (text) - URL to featured image
      - `keywords` (text array) - SEO keywords
      - `published` (boolean) - Publication status
      - `publish_date` (timestamptz) - When post was published
      - `created_at` (timestamptz) - When record was created
      - `updated_at` (timestamptz) - When record was last updated
      - `view_count` (integer) - Number of views (for analytics)

  2. Security
    - Enable RLS on `blog_posts` table
    - Add policy for public to read published posts
    - Only published posts are visible to the public

  3. Indexes
    - Index on slug for fast lookups
    - Index on publish_date for sorting
    - Index on published status for filtering
*/

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  meta_description text NOT NULL,
  author text DEFAULT 'Parker County Junk Pros',
  content text NOT NULL,
  excerpt text NOT NULL,
  featured_image text,
  keywords text[] DEFAULT '{}',
  published boolean DEFAULT false,
  publish_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  view_count integer DEFAULT 0
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published posts"
  ON blog_posts
  FOR SELECT
  USING (published = true);

CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_publish_date ON blog_posts(publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published);
