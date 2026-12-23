import { useEffect } from 'react';

export const SITE_URL = 'https://campustv.ac';
export const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;
export const SITE_NAME = 'Campus TV';

function setMetaTag(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Dynamically updates page title, meta description, canonical URL, Open Graph,
 * Twitter Card, robots directive, and route-specific JSON-LD structured data.
 */
export function usePageMeta({
  title,
  description,
  path = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  publishedTime,
  modifiedTime,
  section,
  jsonLd,
}) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title
      ? title.includes(SITE_NAME)
        ? title
        : `${title} — ${SITE_NAME}`
      : `${SITE_NAME} — University Broadcasting Platform`;

    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const resolvedImage =
      image && /^https?:\/\//i.test(image)
        ? image
        : image
          ? `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`
          : DEFAULT_IMAGE;

    document.title = fullTitle;
    setCanonical(canonicalUrl);
    setMetaTag('name', 'robots', robots);

    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }

    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:image', resolvedImage);

    setMetaTag('name', 'twitter:url', canonicalUrl);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:image', resolvedImage);

    if (type === 'article' && publishedTime) {
      setMetaTag('property', 'article:published_time', publishedTime);
    }
    if (type === 'article' && modifiedTime) {
      setMetaTag('property', 'article:modified_time', modifiedTime);
    }
    if (type === 'article' && section) {
      setMetaTag('property', 'article:section', section);
    }

    // Route-level JSON-LD script
    const scriptId = 'page-json-ld';
    const existing = document.getElementById(scriptId);
    if (serializedJsonLd) {
      const script = existing || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = serializedJsonLd;
      if (!existing) document.head.appendChild(script);
    } else if (existing) {
      existing.remove();
    }

    return () => {
      const stale = document.getElementById(scriptId);
      if (stale) stale.remove();
    };
  }, [
    title,
    description,
    path,
    image,
    type,
    robots,
    publishedTime,
    modifiedTime,
    section,
    serializedJsonLd,
  ]);
}
