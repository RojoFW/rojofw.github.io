import { getRelativeLocaleUrl } from "astro:i18n";
import { getCollection, type CollectionEntry } from "astro:content";
import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";
import config from "@/config";
import { getSortedPosts } from "./getSortedPosts";

function getPostPathSegments(filePath: string | undefined): string[] {
  return (
    filePath
      ?.replace(BLOG_PATH, "")
      .split("/")
      .filter(path => path !== "")
      .filter(path => !path.startsWith("_") && path !== "en")
      .slice(0, -1)
      .map(segment => slugifyStr(segment)) ?? []
  );
}

function getIdSlug(id: string): string {
  const postId = id.split("/");
  return postId.length > 0 ? String(postId[postId.length - 1]) : id;
}

function getPostSlugPath(id: string, filePath: string | undefined): string {
  const pathSegments = getPostPathSegments(filePath);
  const slug = getIdSlug(id);
  return pathSegments.length > 0
    ? [...pathSegments, slug].join("/")
    : String(slug);
}

/**
 * Returns the slug-only path for use as a route param in `getStaticPaths`.
 * No base prefix, no locale — Astro handles those at a higher level.
 * e.g. `/examples/my-post`
 */
export function getPostSlug(id: string, filePath: string | undefined): string {
  return `/${getPostSlugPath(id, filePath)}`;
}

export function getPostLocale(post: Pick<CollectionEntry<"posts">, "id">): "es" | "en" {
  return post.id.startsWith("en/") ? "en" : "es";
}

export function getPostsForLocale(
  posts: CollectionEntry<"posts">[],
  locale: string
): CollectionEntry<"posts">[] {
  return posts.filter(post => getPostLocale(post) === locale);
}

export async function getPostStaticPaths(locale: "es" | "en") {
  const posts = getSortedPosts(getPostsForLocale(await getCollection("posts"), locale));

  return posts.map((post, index) => ({
    params: { slug: getPostSlug(post.id, post.filePath) },
    props: {
      post,
      prevPost: index < posts.length - 1 ? {
        id: posts[index + 1].id,
        title: posts[index + 1].data.title,
        filePath: posts[index + 1].filePath,
      } : null,
      nextPost: index > 0 ? {
        id: posts[index - 1].id,
        title: posts[index - 1].data.title,
        filePath: posts[index - 1].filePath,
      } : null,
    },
  }));
}

/** Returns the canonical URL of the post's own language. */
export function getPostUrl(
  id: string,
  filePath: string | undefined,
  _locale: string | undefined = config.site.lang
): string {
  return getRelativeLocaleUrl(
    getPostLocale({ id }),
    `posts/${getPostSlugPath(id, filePath)}`
  );
}
