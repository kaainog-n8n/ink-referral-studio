import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const STYLES = ["Blackwork", "Fine Line", "Minimalismo", "Anime", "Flores"] as const;

export type PortfolioPost = {
  id: string;
  image_path: string;
  caption: string | null;
  style: string | null;
  position: number;
  published: boolean;
  created_at: string;
};

export function portfolioImageUrl(path: string) {
  return supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
}

/** Feed público: só posts publicados (RLS também garante). */
export const feedQuery = queryOptions({
  queryKey: ["portfolio", "feed"],
  queryFn: async () => {
    const [posts, counts] = await Promise.all([
      supabase.from("portfolio_posts").select("*").eq("published", true).order("position").order("created_at", { ascending: false }),
      supabase.rpc("post_like_counts"),
    ]);
    if (posts.error) throw posts.error;
    const likeMap: Record<string, number> = {};
    for (const c of counts.data ?? []) likeMap[c.post_id] = Number(c.likes);
    return { posts: posts.data as PortfolioPost[], likes: likeMap };
  },
});

/** Todos os posts (rascunhos incluídos) — só retorna tudo para a tatuadora. */
export const adminPostsQuery = queryOptions({
  queryKey: ["portfolio", "admin"],
  queryFn: async () => {
    const { data, error } = await supabase.from("portfolio_posts").select("*").order("position").order("created_at", { ascending: false });
    if (error) throw error;
    return data as PortfolioPost[];
  },
});

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES = 5 * 1024 * 1024;
