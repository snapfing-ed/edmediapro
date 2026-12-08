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
        const p = data.pages || {};
        if (p.announcementEnabled && (p.announcementText || p.announcementMediaUrl)) {
          setBanner({
            text: p.announcementText || '',
            linkText: p.announcementLinkText || '',
            linkUrl: p.announcementLinkUrl || '/contact',
            mode: p.announcementMode || 'festive',
            mediaUrl: p.announcementMediaUrl || ''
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

    if (finalTitle) document.title = finalTitle;
    if (finalDesc) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', finalDesc);
    }
    if (finalImage) {
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute('content', finalImage);
    }
  }, [pathname, siteData]);

  if (!banner) return null;

  const isExternal = /^https?:\/\//i.test(banner.linkUrl);
  const isVideo = /\.(mp4|webm|ogg)($|\?)/i.test(banner.mediaUrl) || banner.mode === 'video';
  const isFestive = banner.mode === 'festive' || banner.mode === 'marquee';

  return (
    <div
      role="region"
      aria-label="Site Promotion"
      style={{
        width: '100%',
        background: isFestive
          ? 'linear-gradient(90deg, #0b1c36 0%, #163b70 35%, #7f1d1d 70%, #0f2544 100%)'
          : '#0b1c36',
        color: '#ffffff',
        borderBottom: '1px solid rgba(255, 255, 255, 0.16)',
        padding: '0.48rem 1rem',
        textAlign: 'center',
        fontSize: '0.84rem',
        fontWeight: 600,
        lineHeight: 1.35,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        flexWrap: 'wrap'
      }}
    >
      {banner.mediaUrl && (
        isVideo ? (
          <video
            src={banner.mediaUrl}
            autoPlay
            loop
            muted
            playsInline
            style={{ height: '34px', maxWidth: '180px', borderRadius: '6px', objectFit: 'cover' }}
          />
        ) : (
          <img
            src={banner.mediaUrl}
            alt="Promo"
            style={{ height: '34px', maxWidth: '180px', borderRadius: '6px', objectFit: 'cover' }}
          />
        )
      )}

      {banner.text && <span>{banner.text}</span>}

      {banner.linkText && (
        isExternal ? (
          <a
            href={banner.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: '#ffffff',
              color: '#0f2544',
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              textDecoration: 'none',
              fontSize: '0.78rem',
              fontWeight: 800
            }}
          >
            {banner.linkText} &rarr;
          </a>
        ) : (
          <Link
            to={banner.linkUrl}
            style={{
              background: '#ffffff',
              color: '#0f2544',
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              textDecoration: 'none',
              fontSize: '0.78rem',
              fontWeight: 800
            }}
          >
            {banner.linkText} &rarr;
          </Link>
        )
      )}
    </div>
  );
}