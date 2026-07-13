import Link from "next/link";
import { ArrowLeft, Calendar, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";

const blogPosts = [
  {
    title: "How to schedule 100 posts in under an hour",
    excerpt: "A practical guide to using bulk upload and scheduling to plan an entire month of content in record time.",
    category: "Productivity",
    date: "Jan 12, 2026",
    readTime: "6 min",
    gradient: "from-brand-400 to-brand-600",
  },
  {
    title: "The anatomy of a viral Instagram reel",
    excerpt: "We analyzed 1,000 viral reels to find the patterns. Here's what actually drives reach and engagement.",
    category: "Strategy",
    date: "Jan 8, 2026",
    readTime: "8 min",
    gradient: "from-rose-400 to-rose-600",
  },
  {
    title: "AI caption writing: prompts that work",
    excerpt: "Master the art of prompting our AI to generate captions that sound exactly like your brand voice.",
    category: "AI",
    date: "Jan 3, 2026",
    readTime: "5 min",
    gradient: "from-violet-400 to-violet-600",
  },
  {
    title: "Cross-platform posting best practices",
    excerpt: "Each platform has its own language. Here's how to adapt your content without rewriting everything.",
    category: "Strategy",
    date: "Dec 28, 2025",
    readTime: "7 min",
    gradient: "from-sky-400 to-sky-600",
  },
  {
    title: "Building a content calendar that sticks",
    excerpt: "The framework top creators use to plan, batch and publish consistently without burnout.",
    category: "Workflow",
    date: "Dec 20, 2025",
    readTime: "9 min",
    gradient: "from-amber-400 to-amber-600",
  },
  {
    title: "Analytics that actually matter",
    excerpt: "Stop chasing vanity metrics. These are the 5 numbers that predict your social media growth.",
    category: "Analytics",
    date: "Dec 15, 2025",
    readTime: "6 min",
    gradient: "from-emerald-400 to-emerald-600",
  },
];

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>

          <div className="mt-8 max-w-2xl">
            <Badge variant="brand">Blog</Badge>
            <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Insights for social media creators
            </h1>
            <p className="mt-4 text-pretty text-lg text-ink-soft">
              Strategies, tutorials and inspiration to help you publish smarter,
              not harder.
            </p>
          </div>

          {/* Featured post */}
          <Card className="mt-12 overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className={`relative min-h-[240px] bg-gradient-to-br ${blogPosts[0].gradient}`}>
                <div className="absolute inset-0 grid place-items-center">
                  <span className="text-6xl font-bold text-white/30">Macial</span>
                </div>
              </div>
              <div className="flex flex-col justify-center p-8">
                <Badge variant="brand" className="w-fit">Featured</Badge>
                <h2 className="mt-4 text-2xl font-bold text-ink">{blogPosts[0].title}</h2>
                <p className="mt-2 text-sm text-ink-soft">{blogPosts[0].excerpt}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-ink-soft">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {blogPosts[0].date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {blogPosts[0].readTime}
                  </span>
                </div>
                <Button className="mt-6 w-fit">
                  Read article
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Posts grid */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {blogPosts.slice(1).map((post, i) => (
              <Card key={i} className="group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-card">
                <div className={`relative h-40 bg-gradient-to-br ${post.gradient}`}>
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="text-3xl font-bold text-white/30">{post.category}</span>
                  </div>
                </div>
                <div className="p-5">
                  <Badge variant="default">{post.category}</Badge>
                  <h3 className="mt-3 text-base font-semibold text-ink">{post.title}</h3>
                  <p className="mt-2 text-sm text-ink-soft">{post.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-ink-soft">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
