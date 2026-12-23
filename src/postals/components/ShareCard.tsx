import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Download, Link, MailOpen, Share2, X } from 'lucide-react';
import type { Language, ProjectDocument } from '../types/document';
import { decodeCard, encodeCard } from '../storage/cardLink';
import { StudioDialog } from './StudioDialog';
import { Player } from './Player';
import { studioCopy } from '../i18n/studio';
import { TRANSLATIONS } from '../i18n/translations';
import { CardPreview } from './PageStrip';
import { pagesOf } from '../engine/pages';

const copy = {
  es: {
    title: 'Comparte tu postal', copy: 'Copiar enlace', copied: 'Enlace copiado', qr: 'Descargar QR',
    note: 'El enlace contiene la postal y sus textos. Cualquiera que lo reciba puede abrirlo y reenviarlo. Los cambios posteriores no se incluyen.',
    fallback: 'Para enviar diseños grandes o con fotos, voz o música propia, descarga la postal como vídeo, imagen o PDF.',
    gift: 'Tienes una postal', open: 'Abrir mi postal', own: 'Crea tu propia postal', invalid: 'El enlace está incompleto o no es válido.',
  },
  eu: {
    title: 'Partekatu postala', copy: 'Kopiatu esteka', copied: 'Esteka kopiatuta', qr: 'Deskargatu QR kodea',
    note: 'Estekak postala eta testuak biltzen ditu. Jasotzen duen edonork ireki eta birbidali dezake. Ondorengo aldaketak ez dira sartuko.',
    fallback: 'Diseinu handiak edo argazkiak, ahotsa edo zure musika dituztenak bidaltzeko, deskargatu bideo, irudi edo PDF gisa.',
    gift: 'Postal bat duzu', open: 'Ireki nire postala', own: 'Sortu zure postala', invalid: 'Esteka osatu gabe dago edo ez da baliozkoa.',
  },
  en: {
    title: 'Share your card', copy: 'Copy link', copied: 'Link copied', qr: 'Download QR',
    note: 'The link contains the card and its text. Anyone who receives it can open and forward it. Future edits won’t be included.',
    fallback: 'For larger cards or designs with photos, voice or personal audio, download a video, image or PDF to send.',
    gift: 'You have a card', open: 'Open my card', own: 'Create your own card', invalid: 'This link is incomplete or invalid.',
  },
};

export function ShareCard({ lang, doc, onClose, onDownload }: {
  lang: Language; doc: ProjectDocument; onClose: () => void; onDownload: () => void;
}) {
  const t = copy[lang];
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const link = useMemo(() => {
    const data = encodeCard(doc, lang);
    return data ? location.origin + location.pathname + '#postal=' + data : '';
  }, [lang, doc]);

  useEffect(() => {
    if (!link || link.length > 2850) return;
    let active = true;
    import('qrcode').then(({ toDataURL }) => toDataURL(link, {
      errorCorrectionLevel: 'L', margin: 4, width: 1200, color: { dark: '#092f28' },
    })).then(src => { if (active) setQr(src); }).catch(() => setQr(''));
    return () => { active = false; };
  }, [link]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch { input.current?.select(); }
  }
  return <StudioDialog title={t.title} onClose={onClose} className="size-dialog send-card">
    <article>
      <header><h2>{t.title}</h2><button aria-label={studioCopy[lang].close} onClick={onClose}><X size={20} /></button></header>
      <div className="share-preview">
        <CardPreview doc={pagesOf(doc)[0]} size={450} />
        {qr && <a href={qr} download="gureworld-postal-qr.png"><img alt="" src={qr} /><Download size={14} />{t.qr}</a>}
      </div>
      <p>{link ? t.note : t.fallback}</p>
      {link && <>
        <label><Link size={16} /><input aria-label={t.copy} ref={input} value={link} readOnly onFocus={e => e.currentTarget.select()} /></label>
        <button className="design-cta" onClick={copyLink}>
          {copied ? <Check size={18} /> : <Copy size={18} />}{copied ? t.copied : t.copy}
        </button>
        {typeof navigator.share === 'function' && <button className="share-secondary"
          onClick={() => navigator.share({ title: 'Gureworld · Taller de Postales', url: link }).catch(() => input.current?.select())}>
          <Share2 size={16} />{TRANSLATIONS[lang].exportShare}
        </button>}
      </>}
      <button className={link ? 'share-secondary' : 'design-cta'} onClick={onDownload}>
        <Download size={16} />{TRANSLATIONS[lang].export}
      </button>
    </article>
  </StudioDialog>;
}

export function extractEncodedCardFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  if (location.hash.startsWith('#postal=')) return location.hash.slice('#postal='.length);
  if (location.hash.startsWith('#gabon=')) return location.hash.slice('#gabon='.length);
  const param = new URLSearchParams(location.search).get('card');
  return param || null;
}

export function ReceivedCard() {
  const [open, setOpen] = useState(false);
  const card = useMemo(() => {
    try {
      const encoded = extractEncodedCardFromUrl();
      return encoded ? decodeCard(encoded) : null;
    } catch {
      return null;
    }
  }, []);
  const lang = card?.lang ?? 'es';
  const t = copy[lang];
  return <div className="postal-root"><main className="received" lang={lang}>
    <div className="snowfall" aria-hidden="true" />
    <article>
      <div><img src="/postals/mark.svg" alt="" />Gureworld · Taller de Postales</div>
      <h1>{card ? t.gift : t.invalid}</h1>
      {card && <button className="letter" onClick={() => setOpen(true)}>
        <span><CardPreview doc={card.doc} size={600} /><i>✦</i></span>
        <strong><MailOpen size={19} />{t.open}</strong>
      </button>}
      <a href={location.pathname}>{t.own} · Gureworld<ArrowRight size={16} /></a>
    </article>
    {open && card && <Player doc={card.doc} lang={lang} onClose={() => setOpen(false)} />}
  </main></div>;
}
