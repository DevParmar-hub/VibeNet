import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorText } from "../lib/api";

export default function usePagedPosts(basePath) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const reqId = useRef(0);
  const sentinelRef = useRef(null);

  const load = useCallback(
    async (reset) => {
      if (!reset && busy.current) return;
      const id = ++reqId.current; // stale responses (old page/profile) are ignored
      busy.current = true;
      setLoading(true);
      try {
        const qs = new URLSearchParams({ limit: "10" });
        if (!reset && cursor) qs.set("cursor", cursor);
               const sep = basePath.includes("?") ? "&" : "?";
        const data = await api.get(`${basePath}${sep}${qs}`);
        if (id !== reqId.current) return;
        setPosts((prev) => (reset ? data.posts : [...prev, ...data.posts]));
        setCursor(data.nextCursor);
        setHasMore(Boolean(data.nextCursor));
        setError("");
      } catch (err) {
        if (id === reqId.current) setError(errorText(err));
      } finally {
        if (id === reqId.current) {
          busy.current = false;
          setLoading(false);
        }
      }
    },
    [basePath, cursor]
  );

  useEffect(() => {
    setPosts([]);
    setCursor(null);
    setHasMore(true);
    setError("");
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basePath]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || error) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) load(false);
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, error, load]);

  return { posts, setPosts, hasMore, loading, error, sentinelRef, loadMore: () => load(false) };
}