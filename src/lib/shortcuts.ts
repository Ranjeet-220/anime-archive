export interface ShortcutItem {
  id: string;
  keys: string[];
  chord?: boolean;
  description: string;
}

export interface ShortcutGroup {
  id: string;
  label: string;
  items: ShortcutItem[];
}

export const GO_CHORD_ROUTES: Record<string, string> = {
  h: "/",
  a: "/anime",
  m: "/museum",
  t: "/timeline",
  s: "/studios",
  c: "/creators",
};

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    id: "general",
    label: "General",
    items: [
      {
        id: "command-palette",
        keys: ["⌘", "K"],
        description: "Open search & command palette (or Ctrl+K)",
      },
      {
        id: "quick-search",
        keys: ["/"],
        description: "Focus quick search",
      },
      {
        id: "shortcuts-help",
        keys: ["?"],
        description: "Toggle keyboard shortcuts help",
      },
      {
        id: "dismiss",
        keys: ["Esc"],
        description: "Close active dialog or menu",
      },
    ],
  },
  {
    id: "navigation",
    label: "Navigation Chords",
    items: [
      { id: "go-home", keys: ["g", "h"], chord: true, description: "Go to Home" },
      { id: "go-anime", keys: ["g", "a"], chord: true, description: "Go to Anime Catalog" },
      { id: "go-museum", keys: ["g", "m"], chord: true, description: "Go to 3D Museum" },
      { id: "go-timeline", keys: ["g", "t"], chord: true, description: "Go to Timeline" },
      { id: "go-studios", keys: ["g", "s"], chord: true, description: "Go to Studios" },
      { id: "go-creators", keys: ["g", "c"], chord: true, description: "Go to Creators" },
    ],
  },
  {
    id: "palette",
    label: "Inside Command Palette",
    items: [
      {
        id: "palette-move",
        keys: ["↑", "↓"],
        description: "Move selection up or down",
      },
      {
        id: "palette-open",
        keys: ["↵"],
        description: "Open highlighted result",
      },
    ],
  },
];

/** Return true if the keyboard event target is an editable field where global keys should be ignored. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
  };
  if (el.isContentEditable) return true;
  const tag = el.tagName?.toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/** Return true if a keydown event should toggle the shortcuts help dialog. */
export function shouldOpenShortcutsHelp(event: {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  target: EventTarget | null;
}): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  if (isEditableTarget(event.target)) return false;
  return event.key === "?";
}

/** Resolve the second key of a `g <key>` navigation chord to an app route path. */
export function resolveGoChordRoute(key: string): string | null {
  const normalized = key.trim().toLowerCase();
  return GO_CHORD_ROUTES[normalized] ?? null;
}
