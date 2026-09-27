const textCollator = new Intl.Collator("vi", { sensitivity: "base", numeric: true });

export function compareVietnameseText(a?: string | null, b?: string | null) {
  return textCollator.compare((a ?? "").trim(), (b ?? "").trim());
}

export function compareVietnamesePersonNames(a?: string | null, b?: string | null) {
  const aName = (a ?? "").trim();
  const bName = (b ?? "").trim();
  const aParts = aName.split(/\s+/).filter(Boolean);
  const bParts = bName.split(/\s+/).filter(Boolean);
  const byGivenName = textCollator.compare(aParts.at(-1) ?? "", bParts.at(-1) ?? "");
  return byGivenName || textCollator.compare(aName, bName);
}

export function byNewestDate(a?: string | null, b?: string | null) {
  return new Date(b ?? 0).getTime() - new Date(a ?? 0).getTime();
}
