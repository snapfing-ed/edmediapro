import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function TopAnnouncementBar() {
  const { pathname } = useLocation();
  const [banner, setBanner] = useState(null);
  const [siteData, setSiteData] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/site', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSiteData(data);
        if (data.pages?.announcementEnabled && data.pages?.announcementText) {
          setBanner({
            text: data.pages.announcementText,
            linkText: data.pages.announcementLinkText,
            linkUrl: data.pages.announcementLinkUrl || '/contact'
          });
        } else {
          setBanner(null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!siteData?.settings) return;
    const settings = siteData.settings;
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');
    const routeSeo = settings.pageSeo?.[normalizedPath] || {};

    const finalTitle = routeSeo.title || settings.seoTitle;
    const finalDesc = routeSeo.description || settings.seoDescription;
    const finalImage = routeSeo.ogImage || settings.ogImageUrl;

    if (finalTitle) {
      document.title = finalTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', finalTitle);
    }
    if (finalDesc) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', finalDesc);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', finalDesc);
    }
    if (finalImage) {
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute('content', finalImage);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://edmediapro.vercel.app${normalizedPath === '/' ? '/' : normalizedPath}`);
    }
  }, [pathname, siteData]);

  if (!banner) return null;

  const isExternal = /^https?:\/\//i.test(banner.linkUrl);

  return (
    <div className="announcement-bar" role="region" aria-label="Site Announcement">
      <span>{banner.text}</span>
      {banner.linkText &&
        (isExternal ? (
          <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="announcement-link">
            {banner.linkText} &rarr;
          </a>
        ) : (
          <Link to={banner.linkUrl} className="announcement-link">
            {banner.linkText} &rarr;
          </Link>
        ))}
    </div>
  );
}
