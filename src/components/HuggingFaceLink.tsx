import React, { useEffect, useState } from 'react';
import { useLang } from '../i18n';

/** Link to a Hugging Face repo with its live all-time download count; without the count if the API fails. */
export const HuggingFaceLink: React.FC<{ repo: string }> = ({ repo }) => {
  const { lang, t } = useLang();
  const [downloads, setDownloads] = useState<number>();
  const isDataset = repo.startsWith('datasets/');

  useEffect(() => {
    const abort = new AbortController();
    setDownloads(undefined);
    fetch(`https://huggingface.co/api/${isDataset ? repo : `models/${repo}`}?expand[]=downloadsAllTime`, { signal: abort.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => setDownloads(data.downloadsAllTime))
      .catch(() => {});
    return () => abort.abort();
  }, [repo, isDataset]);

  return (
    <a
      href={`https://huggingface.co/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className="random-note"
      style={{ textDecoration: 'none', color: 'var(--text)' }}
    >
      <i>🤗</i>{' '}
      {isDataset
        ? t({ en: 'DATASET ON HUGGING FACE', vi: 'BỘ DỮ LIỆU TRÊN HUGGING FACE' })
        : t({ en: 'MODELS ON HUGGING FACE', vi: 'MÔ HÌNH TRÊN HUGGING FACE' })}
      {typeof downloads === 'number' &&
        ` · ${downloads.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} ${t({ en: 'DOWNLOADS', vi: 'LƯỢT TẢI' })}`}{' '}
      <span>↗</span>
    </a>
  );
};
