import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroMotion } from '../components/HeroMotion';
import { CONTACTS } from '../data/siteData';
import { useLang } from '../i18n';

export const ContactPage: React.FC = () => {
  const { t } = useLang();
  const [copied, setCopied] = useState('');

  // Group by the English key so grouping is language-independent.
  const directContacts = CONTACTS.filter((c) => c.group.en === 'DIRECT CONTACT');
  const socialContacts = CONTACTS.filter((c) => c.group.en === 'SOCIAL CHANNELS');
  const workContacts = CONTACTS.filter((c) => c.group.en === 'WORK & CODE' || c.group.en === 'WORK, GAMES & SUPPORT');

  const copyEmail = (address: string) =>
    navigator.clipboard.writeText(address).then(() => {
      setCopied(address);
      setTimeout(() => setCopied(''), 2000);
    });

  return (
    <main className="contact-page">
      <section className="page-section-hero contact-page-hero">
        <img
          alt={t({ en: 'Hanoi old-quarter street after rain with lanterns and a red mailbox', vi: 'Phố cổ Hà Nội sau mưa với đèn lồng và thùng thư đỏ' })}
          style={{
            position: 'absolute',
            height: '100%',
            width: '100%',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            color: 'transparent'
          }}
          src="/images/hero-contact.webp"
        />
        <span className="page-section-hero-shade" />
        <HeroMotion scene="contact" />
        <div className="page-section-hero-content">
          <Link className="back" to="/">
            ← {t({ en: 'INDEX', vi: 'TRANG CHỦ' })}
          </Link>
          <p className="eyebrow">{t({ en: 'CONTACT / LINK HUB', vi: 'LIÊN HỆ / TỔNG HỢP LIÊN KẾT' })}</p>
          <h1>
            {t({ en: 'Find me across the ', vi: 'Tìm tôi trên ' })}
            <em>{t({ en: 'web.', vi: 'internet.' })}</em>
          </h1>
          <p className="contact-lede">
            {t({
              en: 'Contact me directly, explore my code repositories, discuss AI roles or research collaborations—all neatly collected below.',
              vi: 'Liên hệ trực tiếp với tôi, xem các repository mã nguồn, trao đổi về vị trí AI hoặc hợp tác nghiên cứu—tất cả được tổng hợp gọn gàng bên dưới.'
            })}
          </p>
        </div>
      </section>

      <div className="contact-status">
        <i />
        <span>
          {t({
            en: 'ĐẶNG PHƯƠNG NAM · AI STUDENT @ FPT UNIVERSITY',
            vi: 'ĐẶNG PHƯƠNG NAM · SINH VIÊN NGÀNH AI @ ĐẠI HỌC FPT'
          })}
        </span>
        <small>{t({ en: '2026 EDITION', vi: 'PHIÊN BẢN 2026' })}</small>
      </div>

      <div className="contact-links">
        <section>
          <h2>{t({ en: 'DIRECT CONTACT', vi: 'LIÊN HỆ TRỰC TIẾP' })}</h2>
          <div>
            {directContacts.map((item, idx) => (
              <div key={item.slug} className="contact-email">
                <a href={item.href}>
                  <span>
                    <i>{String(idx + 1).padStart(2, '0')}</i> {t(item.title)}
                  </span>
                  <b>{t(item.detail)}</b>
                  <em>↗</em>
                </a>
                {item.href.startsWith('mailto:') && (
                  <button
                    type="button"
                    onClick={() => copyEmail(item.detail.en)}
                    aria-label={t({ en: `Copy ${item.detail.en}`, vi: `Sao chép ${item.detail.vi}` })}
                  >
                    <span aria-live="polite">
                      {copied === item.detail.en ? t({ en: 'COPIED ✓', vi: 'ĐÃ CHÉP ✓' }) : t({ en: 'COPY', vi: 'SAO CHÉP' })}
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>{t({ en: 'SOCIAL CHANNELS', vi: 'MẠNG XÃ HỘI' })}</h2>
          <div>
            {socialContacts.map((item, idx) => (
              <a key={item.slug} href={item.href} target="_blank" rel="noreferrer">
                <span>
                  <i>{String(directContacts.length + idx + 1).padStart(2, '0')}</i> {t(item.title)}
                </span>
                <b>{t(item.detail)}</b>
                <em>↗</em>
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2>{t({ en: 'WORK, CODE & PLATFORMS', vi: 'CÔNG VIỆC, MÃ NGUỒN & NỀN TẢNG' })}</h2>
          <div>
            {workContacts.map((item, idx) => (
              <a key={item.slug} href={item.href} target="_blank" rel="noreferrer">
                <span>
                  <i>{String(directContacts.length + socialContacts.length + idx + 1).padStart(2, '0')}</i> {t(item.title)}
                </span>
                <b>{t(item.detail)}</b>
                <em>↗</em>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* COZY FIRESIDE BANNER */}
      <div className="contact-campfire-banner">
        <div className="campfire-icon-frame">
          <img
            src="/images/collaboration-fire.gif"
            alt={t({ en: 'Warm pixel-art hearth Calcifer', vi: 'Lò sưởi pixel-art ấm áp Calcifer' })}
            width={72}
            height={72}
          />
        </div>
        <div className="campfire-text">
          <span className="eyebrow">
            <i />{' '}
            {t({
              en: 'PULL UP A CHAIR BY THE FIRE · COLLABORATION & RESEARCH',
              vi: 'KÉO GHẾ NGỒI BÊN LÒ SƯỞI · HỢP TÁC & NGHIÊN CỨU'
            })}
          </span>
          <b>{t({ en: 'Warm conversations & open opportunities.', vi: 'Những cuộc trò chuyện ấm áp & cơ hội rộng mở.' })}</b>
          <p>
            {t({
              en: "Whether you want to discuss AI research findings (IEEE IS'26), explore engineering collaborations, or share creative ideas—the hearth is always burning.",
              vi: "Dù bạn muốn trao đổi về kết quả nghiên cứu AI (IEEE IS'26), tìm kiếm cơ hội hợp tác kỹ thuật hay chia sẻ ý tưởng sáng tạo—lò sưởi luôn rực lửa."
            })}
          </p>
        </div>
      </div>
    </main>
  );
};
