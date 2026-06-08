"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import SearchBar from "@/components/search/SearchBar";
import FilterTabs, { SearchFilter } from "@/components/search/FilterTabs";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import SearchResultCard, {
  SearchResult,
} from "@/components/search/SearchResultCard";
import FixedNav from "@/components/FixedNav";
import { getDict } from "@/lib/locales";

export default function SearchPage() {
  const params = useParams<{ lang: string }>();
  const lang = params.lang;
  const d = getDict(lang);

  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState<SearchFilter>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const runSearch = async (
    nextKeyword: string = keyword,
    nextFilter: SearchFilter = filter
  ) => {
    const trimmedKeyword = nextKeyword.trim();

    if (!trimmedKeyword) {
      setResults([]);
      setMessage("");
      return;
    }

    setLoading(true);
    setMessage("");

    const { data, error } = await supabaseBrowser.rpc("search_sake_diary", {
      search_keyword: trimmedKeyword,
      search_filter: nextFilter,
    });

    if (error) {
      console.error(error);
      setMessage(d.searchPage.searchError);
      setResults([]);
      setLoading(false);
      return;
    }

    const baseResults = (data ?? []) as SearchResult[];

    const {
      data: { user },
    } = await supabaseBrowser.auth.getUser();

    if (!user || baseResults.length === 0) {
      setResults(baseResults);
      setLoading(false);
      return;
    }

    const sakeIds = baseResults.map((item) => item.sake_id);

    const { data: notes, error: notesError } = await supabaseBrowser
      .from("tasting_notes")
      .select(`
        sake_id,
        rating,
        aroma_note,
        taste_note,
        memo,
        want_to_drink_again,
        is_public,
        tasted_at
      `)
      .eq("user_id", user.id)
      .in("sake_id", sakeIds);

    if (notesError) {
      console.error("tasting_notes fetch error:", notesError);
      setResults(baseResults);
      setLoading(false);
      return;
    }

    const noteMap = new Map(
      (notes ?? []).map((note) => [note.sake_id, note])
    );

    const resultsWithNotes: SearchResult[] = baseResults.map((item) => ({
      ...item,
      tasting_note: noteMap.get(item.sake_id) ?? null,
    }));

    setResults(resultsWithNotes);
    setLoading(false);
  };

  const handleSearch = async (nextKeyword: string) => {
    if (nextKeyword === "__CLEAR__") {
      setKeyword("");
      setResults([]);
      setMessage("");
      return;
    }

    setKeyword(nextKeyword);

    if (!nextKeyword.trim()) {
      setResults([]);
      setMessage("");
      return;
    }

    await runSearch(nextKeyword, filter);
  };

  const handleFilterChange = async (nextFilter: SearchFilter) => {
    setFilter(nextFilter);

    if (!keyword.trim()) {
      setResults([]);
      setMessage("");
      return;
    }

    await runSearch(keyword, nextFilter);
  };

  return (
    <main
      style={{
        padding: "24px 16px",
        paddingBottom: 72,
        maxWidth: 720,
        margin: "0 auto",
      }}
    >
      <h1>{d.searchPage.title}</h1>

      <SearchBar onSearch={handleSearch} dict={d.searchBar} />

      <FilterTabs value={filter} onChange={handleFilterChange} />

      {loading ? <p>{d.searchPage.searching}</p> : null}

      {message ? <p>{message}</p> : null}

      {!loading && !message && keyword.trim() && results.length === 0 ? (
        <p>{d.searchPage.noResults}</p>
      ) : null}

      <div style={{ display: "grid", gap: 12 }}>
        {results.map((item, index) => (
          <SearchResultCard
            key={`${item.sake_id}-${index}`}
            item={item}
            lang={lang}
            dict={d.searchResultCard}
          />
        ))}
      </div>

      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}