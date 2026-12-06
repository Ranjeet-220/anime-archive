"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { CoverArt } from "@/components/ui/anime-card";
import type { SearchResultDto } from "@/lib/types";
import { cn } from "@/lib/utils";

type SearchResponse = {
  query: string;
  results: SearchResultDto[];
  error: string | null;
};

export function useArchiveSearch(query: string) {
  const [response, setResponse] = useState<SearchResponse>();
  const term = query.trim().slice(0, 100);
  const current = term.length >= 2 && response?.query === term ? response : undefined;

  useEffect(() => {
    if (term.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as { results?: SearchResultDto[] };
        if (!controller.signal.aborted) {
          setResponse({ query: term, results: data.results ?? [], error: null });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResponse({ query: term, results: [], error: "Search failed. Please try again." });
        }
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  return {
    results: current?.results ?? [],
    error: current?.error ?? null,
    loading: term.length >= 2 && !current,
  };
}

export function AnimeTitleInput({
  value,
  onChange,
  results,
  label,
  id,
  name,
  placeholder,
  className,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  results: SearchResultDto[];
  label: string;
  id?: string;
  name?: string;
  placeholder: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = value.trim().toLowerCase();

  function matchOrder(result: SearchResultDto) {
    const title = result.title.toLowerCase();
    if (title === term) return 0;
    if (title.startsWith(term)) return 1;
    return title.includes(term) ? 2 : 3;
  }

  const suggestions = results
    .filter((result) => result.type === "anime")
    .sort((a, b) => matchOrder(a) - matchOrder(b))
    .slice(0, 6);
  const expanded = open && term.length >= 2 && suggestions.length > 0;
  const selection = expanded ? suggestions[active] : undefined;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function select(suggestion: SearchResultDto) {
    close();
    router.push(`/anime/${encodeURIComponent(suggestion.slug)}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && suggestions.length) {
      event.preventDefault();
      setOpen(true);
      const last = suggestions.length - 1;
      if (event.key === "ArrowDown") setActive(active >= last ? 0 : active + 1);
      else setActive(active <= 0 ? last : active - 1);
    } else if (event.key === "Enter" && selection) {
      event.preventDefault();
      select(selection);
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault();
      close();
    } else if (event.key === "Enter") {
      close();
    }
  }

  return (
    <div className="relative">
      <input
        autoFocus={autoFocus}
        type="search"
        role="combobox"
        id={id}
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={selection ? `${listId}-${active}` : undefined}
        autoComplete="off"
        name={name}
        value={value}
        placeholder={placeholder}
        className={className}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={handleKeyDown}
      />
      {expanded && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Anime suggestions"
          className="absolute inset-x-0 top-full z-30 mt-1 rounded-lg border border-line-2 bg-charcoal p-1 shadow-xl"
        >
          {suggestions.map((suggestion, index) => (
            <li
              id={`${listId}-${index}`}
              key={suggestion.slug}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(suggestion)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-paper hover:bg-white/10",
                index === active && "bg-white/10"
              )}
            >
              {suggestion.coverUrl ? (
                <span className="relative h-9 w-7 shrink-0 overflow-hidden rounded bg-ink" aria-hidden="true">
                  <CoverArt
                    title={suggestion.title}
                    slug={suggestion.slug}
                    coverUrl={suggestion.coverUrl}
                    sizes="28px"
                    quality={75}
                    className="h-full w-full"
                  />
                </span>
              ) : (
                <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1 truncate text-sm">{suggestion.title}</span>
              {suggestion.year && <span className="shrink-0 text-xs text-muted">{suggestion.year}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
