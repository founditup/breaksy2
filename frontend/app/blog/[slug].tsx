import Head from "expo-router/head";
import { Link, useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { PublicHeader } from "@/src/components/marketing/PublicHeader";
import { blogPosts } from "@/src/content/marketing";

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}
export default function BlogPostPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post)
    return (
      <View style={s.missing}>
        <Text>Article not found.</Text>
        <Link href="/blog">Back to the journal</Link>
      </View>
    );
  const url = `https://breaksy-1.vercel.app/blog/${post.slug}`;
  const date = post.reviewedAt || "2026-09-12";
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: date,
    dateModified: date,
    author: { "@type": "Organization", name: "Breaksy content team" },
    publisher: { "@type": "Organization", name: "Breaksy" },
    mainEntityOfPage: url,
    citation: post.sources?.map((source) => source.url),
  };
  return (
    <>
      <Head>
        <title>{post.title} | Breaksy</title>
        <meta name="description" content={post.excerpt} />
        <meta name="author" content="Breaksy content team" />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:url" content={url} />
        <script type="application/ld+json">
          {JSON.stringify(schema).replace(/</g, "\\u003c")}
        </script>
      </Head>
      <ScrollView style={s.page} contentContainerStyle={s.content}>
        <PublicHeader />
        <View style={s.article}>
          <Link href="/blog" style={s.link}>
            Breaksy Journal
          </Link>
          <Text style={s.meta}>{post.readMinutes} MIN READ</Text>
          <Text accessibilityRole="header" style={s.title}>
            {post.title}
          </Text>
          <Text style={s.lead}>{post.excerpt}</Text>
          <Text style={s.byline}>
            Breaksy content team / {date} / Educational guidance
            {post.reviewedBy ? ` / Reviewed by ${post.reviewedBy}` : ""}
          </Text>
          <View style={s.rule} />
          {post.answer && (
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.heading}>
                Quick answer
              </Text>
              <Text style={s.body}>{post.answer}</Text>
            </View>
          )}
          {post.sections.map((section) => (
            <View key={section.heading} style={s.section}>
              <Text accessibilityRole="header" style={s.heading}>
                {section.heading}
              </Text>
              <Text selectable style={s.body}>
                {section.body}
              </Text>
            </View>
          ))}
          {!!post.sources?.length && (
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.heading}>
                Sources and further reading
              </Text>
              {post.sources.map((source) => (
                <Link
                  key={source.url}
                  href={source.url as `https://${string}`}
                  style={s.link}
                >
                  {source.title}
                </Link>
              ))}
            </View>
          )}
          <Text style={s.byline}>
            General educational support, not medical care. Seek qualified help
            for medical concerns or immediate danger.
          </Text>
          <View style={s.section}>
            <Text accessibilityRole="header" style={s.heading}>
              Related reading
            </Text>
            {blogPosts
              .filter((p) => p.slug !== post.slug)
              .slice(0, 3)
              .map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} style={s.link}>
                  {p.title}
                </Link>
              ))}
          </View>
          <View style={s.callout}>
            <Text style={s.calloutTitle}>Take the next step privately.</Text>
            <Text style={s.calloutBody}>
              Record your next step and choose the support that fits you.
            </Text>
            <Link href="/auth" style={s.link}>
              Open Breaksy
            </Link>
          </View>
        </View>
      </ScrollView>
    </>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAFCFB" },
  content: { paddingBottom: 80 },
  article: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  meta: { color: "#16856F", fontSize: 12, fontWeight: "800" },
  title: {
    color: "#172923",
    fontSize: 32,
    lineHeight: 42,
    fontWeight: "800",
    marginTop: 14,
  },
  lead: { color: "#5E7169", fontSize: 20, lineHeight: 31, marginTop: 18 },
  byline: { color: "#7B8983", fontSize: 12, lineHeight: 19, marginTop: 18 },
  rule: { height: 1, backgroundColor: "#CBD8D3", marginVertical: 38 },
  section: { marginBottom: 30 },
  heading: { color: "#193029", fontSize: 26, fontWeight: "800" },
  body: { color: "#52645D", fontSize: 17, lineHeight: 28, marginTop: 10 },
  callout: {
    backgroundColor: "#EAF4EF",
    borderRadius: 6,
    padding: 28,
    marginTop: 24,
  },
  calloutTitle: { color: "#17372E", fontSize: 22, fontWeight: "800" },
  calloutBody: { color: "#5B6C65", fontSize: 15, lineHeight: 23, marginTop: 8 },
  link: { color: "#13725E", fontWeight: "800", marginTop: 18 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
});
