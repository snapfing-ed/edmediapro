import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function TopAnnouncementBar() {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/site', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.settings?.seoTitle) document.title = data.settings.seoTitle;
        if (data.settings?.seoDescription) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute('content', data.settings.seoDescription);
        }
        if (data.pages?.announcementEnabled && data.pages?.announcementText) {
          setBanner({
            text: data.pages.announcementText,
            linkText: data.pages.announcementLinkText,
            linkUrl: data.pages.announcementLinkUrl || '/contact'
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!banner) return null;

  const isExternal = /^https?:\/\//i.test(banner.linkUrl);

  return (
    <div
      role="region"
      aria-label="Site Announcement"
      style={{
        position: 'relative',
        zIndex: 1100,
        width: '100%',
        background: '#0f2544',
        color: '#ffffff',
        borderBottom: '1px solid rgba(255, 255, 255, 0.16)',
        padding: '0.6rem 1rem',
        textAlign: 'center',
        fontSize: '0.86rem',
        fontWeight: 600,
        lineHeight: 1.4
      }}
    >
      <span>{banner.text}</span>
      {banner.linkText && (
        isExternal ? (
          <a
            href={banner.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#93c5fd', textDecoration: 'underline', marginLeft: '0.45rem', fontWeight: 700 }}
          >
            {banner.linkText} &rarr;
          </a>
        ) : (
          <Link
            to={banner.linkUrl}
            style={{ color: '#93c5fd', textDecoration: 'underline', marginLeft: '0.45rem', fontWeight: 700 }}
          >
            {banner.linkText} &rarr;
          </Link>
        )
      )}
    </div>
  );
}