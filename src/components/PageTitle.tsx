import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { POSTS, PROJECTS, SITE_METADATA } from '../data/siteData';
import { useLang } from '../i18n';
import type { Localized } from '../i18n';

const PAGE_TITLES: Record<string, Localized> = {
  '/projects': { en: 'Projects', vi: 'Dự án' },
  '/education': { en: 'Education, Papers & Experience', vi: 'Học vấn, Bài báo & Kinh nghiệm' },
  '/skills': { en: 'Skills', vi: 'Kỹ năng' },
  '/library': { en: 'Library', vi: 'Thư viện' },
  '/contact': { en: 'Contact', vi: 'Liên hệ' }
};

/** Gives every route its own browser-tab / search-result title. */
export const PageTitle: React.FC = () => {
  const { pathname } = useLocation();
  const { t } = useLang();

  useEffect(() => {
    const [, section, slug] = pathname.split('/');
    const page = slug
      ? section === 'projects'
        ? PROJECTS.find((p) => p.slug === slug)?.name
        : POSTS.find((p) => p.slug === slug)?.title
      : PAGE_TITLES[`/${section}`];
    document.title = page ? `${t(page)} — Đặng Phương Nam` : SITE_METADATA.title;
  }, [pathname, t]);

  return null;
};
