import React from 'react';
import { useLang } from '../i18n';
import type { ResultChart } from '../data/projects';

/** Measured results as plain labelled bars; the project's own result is the coloured one. */
export const ResultBars: React.FC<{ chart: ResultChart }> = ({ chart }) => {
  const { lang, t } = useLang();
  return (
    <figure className="case-results">
      <b className="case-results-title">{t(chart.title)}</b>
      {chart.groups.map((group) => (
        <section key={group.name.en}>
          <h3>{t(group.name)}</h3>
          <dl>
            {group.rows.map(([label, value, isOurs]) => (
              <div key={label.en} className={isOurs ? 'ours' : undefined}>
                <dt>{t(label)}</dt>
                <dd>
                  <i style={{ width: `${(value / group.max) * 100}%` }} />
                  <span>{value.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}{group.unit && t(group.unit)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <figcaption>{t(chart.note)}</figcaption>
    </figure>
  );
};
