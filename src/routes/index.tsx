import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Page, EmptyState } from "@/components/ltk/Page";
import { Lily } from "@/components/ltk/ornaments";
import { supabase } from "@/integrations/supabase/client";
import { feedQuery, portfolioImageUrl, STYLES, type PortfolioPost } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Início — LTK Tattoo Studio" },
      { name: "description", content: "Portfólio, indicações e agendamentos do LTK Tattoo Studio." },
      { property: "og:title", content: "Início — LTK Tattoo Studio" },
      { property: "og:description", content: "Portfólio, indicações e agendamentos do LTK Tattoo Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(feedQuery),
  component: Home,
  errorComponent: () => (
    <Page title="Início">
      <EmptyState icon={<Lily className="size-12" />} title="Não foi possível carregar" text="Tente novamente em instantes." />
    </Page>
  ),
});

function Home() {
  const { data } = useSuspenseQuery(feedQuery);
  const [style, setStyle] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [mine, setMine] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: u }) => {
      const id = u.user?.id ?? null;
      setUserId(id);
      if (id) {
        const { data: likes } = await supabase.from("post_likes").select("post_id").eq("user_id", id);
        setMine(new Set((likes ?? []).map((l) => l.post_id)));
      }
    });
  }, []);

  const posts = style ? data.posts.filter((p) => p.style === style) : data.posts;

  return (
    <Page title="Início">
      <div className="-mx-5 mb-5 flex gap-3 overflow-x-auto px-5 pb-1" role="group" aria-label="Filtrar por estilo">
        {STYLES.map((s) => (
          <button
            key={s}
            onClick={() => setStyle(style === s ? null : s)}
            aria-pressed={style === s}
            className={cn(
              "tap shrink-0 rounded-full border px-4 text-sm transition-colors",
              style === s ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground",
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={<Lily className="size-12" />}
          title={style ? `Nenhum trabalho em ${style}` : "Em breve, o portfólio"}
          text="As fotos do estúdio aparecem aqui assim que forem publicadas."
        />
      ) : (
        <div className="space-y-6">
          {posts.map((p, i) => (
            <FeedPost
              key={p.id}
              post={p}
              first={i === 0}
              likes={data.likes[p.id] ?? 0}
              liked={mine.has(p.id)}
              userId={userId}
              onLiked={(v) =>
                setMine((prev) => {
                  const n = new Set(prev);
                  if (v) n.add(p.id);
                  else n.delete(p.id);
                  return n;
                })
              }
            />
          ))}
        </div>
      )}
    </Page>
  );
}

function FeedPost({
  post, first, likes, liked, userId, onLiked,
}: { post: PortfolioPost; first: boolean; likes: number; liked: boolean; userId: string | null; onLiked: (v: boolean) => void }) {
  const reduce = useReducedMotion();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [burst, setBurst] = useState(false);
  const lastTap = useRef(0);

  async function toggle(force?: boolean) {
    if (!userId) {
      toast("Entre para curtir os trabalhos.");
      navigate({ to: "/login" });
      return;
    }
    const next = force ?? !liked;
    if (next === liked) return;
    onLiked(next);
    const res = next
      ? await supabase.from("post_likes").insert({ post_id: post.id, user_id: userId })
      : await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", userId);
    if (res.error) {
      onLiked(!next);
      toast.error("Não foi possível salvar a curtida.");
    }
    qc.invalidateQueries({ queryKey: feedQuery.queryKey });
  }

  function onTap() {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (!reduce) {
        setBurst(true);
        setTimeout(() => setBurst(false), 600);
      }
      toggle(true);
    }
    lastTap.current = now;
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="relative aspect-[4/5] bg-muted" onClick={onTap}>
        <img
          src={portfolioImageUrl(post.image_path)}
          alt={post.caption ?? `Tatuagem ${post.style ?? ""}`.trim()}
          className="size-full object-cover"
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : "auto"}
          decoding="async"
        />
        <AnimatePresence>
          {burst && (
            <motion.div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart className="size-20 fill-background text-background drop-shadow" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => toggle()} aria-label={liked ? "Descurtir" : "Curtir"} aria-pressed={liked} className="tap -ml-2 flex items-center gap-1.5 px-2 text-sm">
            <Heart className={cn("size-6", liked ? "fill-foreground text-foreground" : "text-foreground")} />
            <span className="text-muted-foreground">{likes}</span>
          </button>
          <Link to="/agendar" className="tap inline-flex items-center rounded-full bg-foreground px-5 text-sm text-background">
            Agendar
          </Link>
        </div>
        {post.style && <p className="tracking-studio mt-2 text-xs text-muted-foreground">{post.style}</p>}
        {post.caption && <p className="mt-1 text-sm text-foreground">{post.caption}</p>}
      </div>
    </article>
  );
}
