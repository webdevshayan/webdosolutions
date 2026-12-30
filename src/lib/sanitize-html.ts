// Defense-in-depth sanitizer for trusted-author CMS HTML (blog posts stored in
// the DB). The admin UI is session-gated, but if the DB is ever compromised we
// don't want stored XSS in public pages. Strips the dangerous primitives:
// script/iframe/object/embed/link/meta tags, inline event handlers, and
// javascript: URLs. Intentionally allowlist-free so rich authored HTML survives.
const DANGEROUS_TAGS = "script|iframe|object|embed|link|meta";

export function sanitizePostHtml(html: string): string {
  if (!html) return "";
  return html
    // paired dangerous tags (non-greedy across their body)
    .replace(new RegExp(`<\\s*(${DANGEROUS_TAGS})[\\s\\S]*?<\\s*/\\s*\\1\\s*>`, "gi"), "")
    // self-closing / unclosed dangerous tags
    .replace(new RegExp(`<\\s*(?:${DANGEROUS_TAGS})[^>]*>`, "gi"), "")
    // inline event handlers, only inside real tags: <a onclick="..."> -> <a>
    .replace(/(<[a-zA-Z][^>]*?)\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g, "$1")
    // javascript: URLs on href/src
    .replace(/(\shref|\ssrc)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '$1="#"')
    .replace(/(\shref|\ssrc)\s*=\s*javascript:[^\s>]+/gi, '$1="#"');
}
