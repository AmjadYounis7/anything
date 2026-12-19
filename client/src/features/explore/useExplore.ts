import { useEffect, useState } from "react";
import { roomsApi, type PublicRoomsQuery } from "@/features/room/rooms.api";
import type { PublicRoomsPage } from "@/features/room/rooms.types";

const SEARCH_DELAY_MS = 300;

// Public rooms with search, language filter and pages. Typing waits a moment
// before searching so we don't send a request on every key.
export function useExplore() {
  const [query, setQuery] = useState<PublicRoomsQuery>({
    search: "",
    language: "",
    page: 1,
  });
  const [result, setResult] = useState<PublicRoomsPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const page = await roomsApi.listPublic(query);
        if (active) setResult(page);
        if (active) setError("");
      } catch (err) {
        if (active) setError((err as Error).message);
      } finally {
        if (active) setIsLoading(false);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, reloadKey]);

  return {
    query,
    result,
    isLoading,
    error,
    // Changing the search or filter goes back to page 1.
    setSearch: (search: string) => setQuery({ ...query, search, page: 1 }),
    setLanguage: (language: string) =>
      setQuery({ ...query, language, page: 1 }),
    setPage: (page: number) => setQuery({ ...query, page }),
    reload: () => setReloadKey((key) => key + 1),
  };
}
