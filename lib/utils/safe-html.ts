import sanitizeHtml from "sanitize-html";

/** Seller-written text is shown to every visitor, so only plain formatting survives. */
export function safeHtml(dirty: string | null | undefined): string {
  return sanitizeHtml(dirty ?? "", {
    allowedTags: ["p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "a", "blockquote", "code"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow", target: "_blank" }) },
  });
}
