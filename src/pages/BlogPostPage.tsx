import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, BlogPost } from '../lib/supabase';
import { Calendar, Clock, ArrowLeft, Share2 } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchPost(slug);
      incrementViewCount(slug);
    }
  }, [slug]);

  const fetchPost = async (postSlug: string) => {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', postSlug)
      .eq('published', true)
      .maybeSingle();

    if (!error && data) {
      setPost(data);
      updatePageMeta(data);
    }
    setLoading(false);
  };

  const incrementViewCount = async (postSlug: string) => {
    await supabase.rpc('increment_view_count', { post_slug: postSlug }).then(() => {}).catch(() => {});
  };

  const updatePageMeta = (postData: BlogPost) => {
    document.title = `${postData.title} | Parker County Junk Pros Blog`;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', postData.meta_description);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);
    return readTime;
  };

  const shareArticle = async () => {
    const shareData = {
      title: post?.title,
      text: post?.excerpt,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share failed:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navigation />
        <div className="flex flex-col items-center justify-center h-screen px-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Article Not Found</h1>
          <p className="text-xl text-gray-600 mb-8">Sorry, we couldn't find the article you're looking for.</p>
          <Link to="/blog" className="bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Navigation />

      <article className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/blog"
            className="inline-flex items-center text-orange-500 hover:text-orange-600 font-semibold mb-8 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Blog
          </Link>

          {post.featured_image && (
            <div className="rounded-2xl overflow-hidden mb-8 shadow-2xl">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-96 object-cover"
              />
            </div>
          )}

          <header className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>{formatDate(post.publish_date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span>{calculateReadTime(post.content)} min read</span>
              </div>
              <div className="flex items-center gap-2">
                <span>By {post.author}</span>
              </div>
              <button
                onClick={shareArticle}
                className="flex items-center gap-2 text-orange-500 hover:text-orange-600 transition-colors ml-auto"
              >
                <Share2 className="h-5 w-5" />
                Share
              </button>
            </div>

            {post.keywords && post.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {post.keywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="text-sm bg-orange-100 text-orange-600 px-3 py-1 rounded-full"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            )}
          </header>

          <div
            className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-orange-500 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-16 p-8 bg-orange-50 rounded-2xl border-2 border-orange-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Need Junk Removal in Parker County?</h3>
            <p className="text-gray-700 mb-6">
              Parker County Junk Pros provides fast, reliable junk removal services throughout Parker County, Texas.
              Same-day service available!
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="tel:682-393-7838"
                className="bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors inline-block"
              >
                Call (682) 393-7838
              </a>
              <a
                href="sms:682-393-7838"
                className="bg-white text-orange-500 border-2 border-orange-500 px-8 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors inline-block"
              >
                Text for Quote
              </a>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
