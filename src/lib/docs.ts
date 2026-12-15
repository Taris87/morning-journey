/**
 * Builds the public URL of a credential PDF. The PDFs are not part of the repository; they are
 * served from external storage whose base URL comes from NEXT_PUBLIC_DOCS_BASE_URL.
 * Returns null when no valid base URL is configured, so the UI can render a disabled entry.
 */
export function documentUrl(
  file: string,
  base: string | undefined = process.env.NEXT_PUBLIC_DOCS_BASE_URL,
): string | null {
  if (!base || !base.trim()) return null;
  let parsed: URL;
  try {
    parsed = new URL(base.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  if (!/^[A-Za-z0-9._-]+\.pdf$/.test(file)) return null;
  const root = parsed.href.replace(/\/+$/, "");
  return `${root}/${encodeURIComponent(file)}`;
}

/**
 * Public URL of the curriculum vitae. It lives in the same storage as the credentials; its file
 * name comes from NEXT_PUBLIC_CV_FILE, so the button stays disabled until the PDF is uploaded.
 */
export function cvUrl(
  file: string | undefined = process.env.NEXT_PUBLIC_CV_FILE,
  base: string | undefined = process.env.NEXT_PUBLIC_DOCS_BASE_URL,
): string | null {
  return file && file.trim() ? documentUrl(file.trim(), base) : null;
}
