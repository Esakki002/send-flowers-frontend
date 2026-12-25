import React, { useEffect } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { occasions, slugs, pageBody, occasionPath, pageTitle, origin } from '../content/occasions.mjs';
import '../styles/occasion.css';

/** Same content as the static page if a host serves the SPA fallback instead. */
export default function OccasionLanding() {
  const { slug } = useParams<{slug: string}>();
  const { pathname } = useLocation();
  const lang = pathname.startsWith('/ta/') ? 'ta' : 'en';
  const valid = !!slug && slugs.includes(slug);
  useEffect(() => {
    if (!valid || !slug) return;
    const title = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldDescription = description?.content;
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = origin + occasionPath(slug, lang);
    document.head.append(canonical);
    document.title = pageTitle(occasions[slug], lang);
    if (description) description.content = occasions[slug][lang].description;
    return () => {
      document.title = title;
      if (description && oldDescription !== undefined) description.content = oldDescription;
      canonical.remove();
    };
  }, [slug, lang, valid]);
  if (!valid || !slug) return <Navigate to={lang === 'ta' ? '/ta' : '/'} replace />;
  // Pure, escaped build-time copy only: no query/user data reaches this HTML.
  return <div dangerouslySetInnerHTML={{__html:pageBody(slug,lang)}} />;
}
