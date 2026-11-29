import { getCollection } from "astro:content";
import { getPostSlug, getPostsForLocale } from "@/utils/getPostPaths";
import { postFilter } from "@/utils/postFilter";
import config from "@/config";
export { GET } from "../../../posts/[...slug]/index.png";

export async function getStaticPaths() {
  if (!config.features.dynamicOgImage) return [];
  const posts = getPostsForLocale(await getCollection("posts"), "en")
    .filter(post => postFilter(post) && !post.data.ogImage);
  return posts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath) },
    props: post,
  }));
}
