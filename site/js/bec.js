export function themeSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function dialogueListLabel(dialogue) {
  return `${dialogue?.id || ""} · ${dialogue?.title || ""}`.trim();
}

export function packForDialogue(dialogues, id) {
  const key = String(id || "").padStart(3, "0");
  return (dialogues || []).find((item) => item.id === key || item.id === id) || null;
}

export function themesFromPacks(dialogues) {
  const themes = [];
  const seen = new Map();
  for (const dialogue of dialogues || []) {
    const name = dialogue?.theme || "";
    if (!name) continue;
    if (!seen.has(name)) {
      const theme = { name, slug: themeSlug(name), total: 0, dialogues: [] };
      seen.set(name, theme);
      themes.push(theme);
    }
    const theme = seen.get(name);
    theme.total += 1;
    theme.dialogues.push(dialogue);
  }
  return themes;
}

export function completedDialogueIds(saved) {
  const ids = Array.isArray(saved) ? saved : saved?.ids;
  return [...new Set((ids || []).map((id) => String(id || "").padStart(3, "0")).filter((id) => /^\d{3}$/.test(id)))].sort();
}

export function markDialoguePracticed(ids, dialogueId) {
  const next = new Set(completedDialogueIds(ids));
  const key = String(dialogueId || "").padStart(3, "0");
  if (/^\d{3}$/.test(key)) next.add(key);
  return [...next].sort();
}

export function isDialoguePracticed(ids, dialogueId) {
  return completedDialogueIds(ids).includes(String(dialogueId || "").padStart(3, "0"));
}

export function themeProgress(dialogues, practicedIds, themeName) {
  const items = (dialogues || []).filter((item) => item.theme === themeName);
  const practiced = items.filter((item) => isDialoguePracticed(practicedIds, item.id)).length;
  return { practiced, total: items.length };
}

export function themeBySlug(dialogues, slug) {
  return themesFromPacks(dialogues).find((item) => item.slug === slug) || null;
}

export function isLocalPracticeHost(hostname = "") {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

export function mergeLocalBecPack(bec, localPack) {
  return {
    ...(bec || {}),
    words: bec?.words || [],
    dialogues: [...(localPack?.dialogues || []), ...(bec?.dialogues || [])],
  };
}

export function becWordBySource(words, source) {
  const key = String(source || "").toLowerCase();
  return (words || []).find((item) => String(item.source || item.word || "").toLowerCase() === key) || null;
}

export function dialoguePassage(pack) {
  return (pack?.lines || []).map((line) => `${line.speaker === "emma" ? "B" : "A"}: ${line.text}`).join("\n");
}

export function practiceDateFromCompletedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
