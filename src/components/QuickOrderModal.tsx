import {AlertCircle, Check, CheckCircle2, Copy, MessageSquare, ShoppingBag, X} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {buildWhatsAppUrl, siteConfig} from '../config/site';
import {PRODUCTS} from '../content/products';
import {SERVICES} from '../content/services';
import {useOrderModal} from '../context/OrderModalContext';
import {useLocale} from '../i18n/LocaleContext';
import {trackInquirySubmitted, trackWhatsAppClick} from '../services/analytics';
import {web3FormsContactProvider} from '../services/contactService';
import {ROUTE_SEGMENTS} from '../utils/routes';
import {Button} from './ui/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmailOrPhone(raw: string): {valid: boolean; isEmail: boolean} {
  const trimmed = raw.trim();
  if (EMAIL_REGEX.test(trimmed)) {
    return {valid: true, isEmail: true};
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length >= 7 && /^[+\d\s().-]+$/.test(trimmed)) {
    return {valid: true, isEmail: false};
  }
  return {valid: false, isEmail: false};
}

export function QuickOrderModal() {
  const {target, closeQuickOrder} = useOrderModal();
  const {locale, dir, t, to} = useLocale();
  const copy = t.quickOrder;
  const open = Boolean(target);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [selectedKey, setSelectedKey] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{item?: string; name?: string; contact?: string}>({});
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'not_configured' | 'error'
  >('idle');
  const [errorDetail, setErrorDetail] = useState('');
  const [copied, setCopied] = useState(false);

  const catalogOptions = useMemo(() => {
    const productOptions = PRODUCTS.filter((p) => p.readyForSale).map((p) => ({
      key: `product:${p.slug}`,
      kind: 'product' as const,
      slug: p.slug,
      label: p.content[locale].name,
      priceLabel: p.content[locale].priceDisplay,
      whatsappMessage: p.content[locale].whatsappInquiryMessage,
    }));
    const serviceOptions = SERVICES.map((s) => ({
      key: `service:${s.slug}`,
      kind: 'service' as const,
      slug: s.slug,
      label: s.content[locale].title,
      priceLabel: locale === 'ar' ? 'خدمة مخصصة' : 'Custom Scope',
      whatsappMessage: s.content[locale].whatsappMessage,
    }));
    return {productOptions, serviceOptions};
  }, [locale]);

  useEffect(() => {
    if (!target) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    if (target.slug && (target.kind === 'product' || target.kind === 'service')) {
      setSelectedKey(`${target.kind}:${target.slug}`);
    } else {
      setSelectedKey('');
    }
    setErrors({});
    setStatus('idle');
    setErrorDetail('');
    setCopied(false);
    setNote('');

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeQuickOrder();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      previousFocusRef.current?.focus?.();
    };
  }, [target, closeQuickOrder]);

  if (!open || !target) {
    return null;
  }

  const allOptions = [...catalogOptions.productOptions, ...catalogOptions.serviceOptions];
  const matchedOption = allOptions.find((opt) => opt.key === selectedKey);

  const displayTitle = target.title || matchedOption?.label || '';
  const displayPrice = target.priceLabel || matchedOption?.priceLabel || '';
  const hasLockedSelection = Boolean(target.slug && target.title);

  const modalHeading =
    target.kind === 'product'
      ? copy.modalTitleProduct
      : target.kind === 'service'
        ? copy.modalTitleService
        : copy.modalTitleGeneral;

  const baseWhatsappMessage =
    target.whatsappMessage ||
    matchedOption?.whatsappMessage ||
    (locale === 'ar'
      ? `مرحباً نحروتك، أرغب في طلب: ${displayTitle || 'خدمة / منتج رقمي'}`
      : `Hello NahroTech, I would like to place an order for: ${displayTitle || 'a digital product or service'}`);

  const personalizedWhatsappText = [
    baseWhatsappMessage,
    name.trim() ? `${locale === 'ar' ? 'الاسم' : 'Name'}: ${name.trim()}` : '',
    contact.trim() ? `${locale === 'ar' ? 'التواصل' : 'Contact'}: ${contact.trim()}` : '',
    note.trim() ? `${locale === 'ar' ? 'ملاحظة' : 'Note'}: ${note.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = buildWhatsAppUrl(personalizedWhatsappText);

  const fullFormHref =
    matchedOption?.kind === 'product'
      ? `${to(ROUTE_SEGMENTS.contact)}?intent=product&product=${encodeURIComponent(matchedOption.slug)}`
      : matchedOption?.kind === 'service'
        ? `${to(ROUTE_SEGMENTS.contact)}?intent=project&service=${encodeURIComponent(matchedOption.slug)}`
        : to(ROUTE_SEGMENTS.contact);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {item?: string; name?: string; contact?: string} = {};

    const resolvedItemTitle = displayTitle;
    if (!resolvedItemTitle) {
      nextErrors.item = copy.validation.itemRequired;
    }
    if (name.trim().length < 2) {
      nextErrors.name = copy.validation.nameRequired;
    }
    const contactCheck = isValidEmailOrPhone(contact);
    if (!contactCheck.valid) {
      nextErrors.contact = copy.validation.contactInvalid;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setStatus('submitting');
    setErrorDetail('');

    const resolvedIntent =
      matchedOption?.kind === 'product' || target.kind === 'product' ? 'product' : 'project';

    const orderSummary = [
      `Quick Order: ${resolvedItemTitle}${displayPrice ? ` (${displayPrice})` : ''}`,
      `Customer Contact: ${contact.trim()}`,
      note.trim() ? `Note: ${note.trim()}` : 'Note: Standard order request',
    ].join('\n');

    const result = await web3FormsContactProvider.submitInquiry({
      name: name.trim(),
      email: contactCheck.isEmail ? contact.trim() : 'whatsapp-order@nahrotech.com',
      service: resolvedItemTitle,
      description: orderSummary,
      intent: resolvedIntent,
      locale,
      honeypot,
    });

    if (result.ok) {
      setStatus('success');
      trackInquirySubmitted(
        resolvedIntent,
        matchedOption?.slug || target.slug || 'quick-order',
        locale,
      );
      return;
    }

    if (result.reason === 'not_configured') {
      setStatus('not_configured');
      return;
    }

    setStatus('error');
    setErrorDetail(
      result.reason === 'network_error'
        ? t.pages.contact.form.errorNetwork
        : result.message || t.pages.contact.form.errorRejected,
    );
  };

  const inputBaseClass =
    'w-full rounded-lg border border-[var(--nt-border-strong)] bg-[var(--nt-bg)] px-4 py-2.5 text-sm text-[var(--nt-text)] placeholder:text-[var(--nt-text-muted)] focus:border-[#176BCE] focus:outline-none';

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 sm:p-6 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeQuickOrder();
        }
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)] text-[var(--nt-text)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--nt-border)] px-6 py-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShoppingBag
                className="h-4.5 w-4.5 text-[#176BCE] dark:text-[#16C7D9] shrink-0"
                aria-hidden="true"
              />
              <h2 id="quick-order-title" className="text-lg font-bold text-[var(--nt-text)]">
                {modalHeading}
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--nt-text-secondary)]">
              {copy.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuickOrder}
            aria-label={copy.closeLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--nt-border)] text-[var(--nt-text-secondary)] hover:bg-[var(--nt-surface-elevated)] hover:text-[var(--nt-text)] transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[82vh] overflow-y-auto px-6 py-5 space-y-5">
          {status === 'success' ? (
            <div
              role="status"
              className="rounded-xl border border-[var(--nt-success)]/30 bg-[var(--nt-success-bg)] p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="h-5 w-5 text-[var(--nt-success)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[var(--nt-text)]">
                    {copy.successTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                    {copy.successBody}
                  </p>
                </div>
              </div>
              <Button type="button" variant="primary" size="md" onClick={closeQuickOrder}>
                {copy.closeLabel}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="quick-order-hp">Website</label>
                <input
                  id="quick-order-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Selected Item Display OR Selector */}
              {hasLockedSelection ? (
                <div className="rounded-lg border border-[var(--nt-border)] bg-[var(--nt-surface-elevated)] p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[var(--nt-text-muted)]">
                    {copy.itemLabel}
                  </p>
                  <p className="text-sm font-bold text-[var(--nt-text)]">{displayTitle}</p>
                  {displayPrice && (
                    <p className="text-xs font-semibold text-[#176BCE] dark:text-[#16C7D9] tabular-nums">
                      {displayPrice}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label
                    htmlFor="quick-order-item"
                    className="block text-xs font-semibold text-[var(--nt-text)]"
                  >
                    {copy.selectItemLabel} *
                  </label>
                  <select
                    id="quick-order-item"
                    value={selectedKey}
                    onChange={(e) => setSelectedKey(e.target.value)}
                    aria-invalid={Boolean(errors.item)}
                    className={inputBaseClass}
                  >
                    <option value="">{copy.selectItemLabel}</option>
                    <optgroup label={t.nav.store}>
                      {catalogOptions.productOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={t.nav.services}>
                      {catalogOptions.serviceOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  {errors.item && (
                    <p className="text-xs font-medium text-[var(--nt-error)]">{errors.item}</p>
                  )}
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="quick-order-name"
                  className="block text-xs font-semibold text-[var(--nt-text)]"
                >
                  {copy.nameLabel} *
                </label>
                <input
                  ref={nameInputRef}
                  id="quick-order-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  aria-invalid={Boolean(errors.name)}
                  className={inputBaseClass}
                />
                {errors.name && (
                  <p className="text-xs font-medium text-[var(--nt-error)]">{errors.name}</p>
                )}
              </div>

              {/* Email or WhatsApp */}
              <div className="space-y-1.5">
                <label
                  htmlFor="quick-order-contact"
                  className="block text-xs font-semibold text-[var(--nt-text)]"
                >
                  {copy.contactLabel} *
                </label>
                <input
                  id="quick-order-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={copy.contactPlaceholder}
                  aria-invalid={Boolean(errors.contact)}
                  className={inputBaseClass}
                />
                {errors.contact && (
                  <p className="text-xs font-medium text-[var(--nt-error)]">{errors.contact}</p>
                )}
              </div>

              {/* Optional Brief Note */}
              <div className="space-y-1.5">
                <label
                  htmlFor="quick-order-note"
                  className="block text-xs font-semibold text-[var(--nt-text)]"
                >
                  {copy.noteLabel}
                </label>
                <textarea
                  id="quick-order-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={copy.notePlaceholder}
                  className={inputBaseClass}
                />
              </div>

              {status === 'not_configured' && (
                <div
                  role="alert"
                  className="rounded-lg border border-[var(--nt-warning)]/40 bg-[var(--nt-warning-bg)] p-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-[var(--nt-text)]"
                >
                  <AlertCircle
                    className="h-4 w-4 text-[var(--nt-warning)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <p className="font-bold">{copy.notConfiguredTitle}</p>
                    <p>{copy.notConfiguredBody}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(personalizedWhatsappText).then(() => {
                            setCopied(true);
                          });
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--nt-border-strong)] bg-[var(--nt-surface)] px-3 py-1 text-xs font-semibold text-[var(--nt-text)] hover:border-[#176BCE] cursor-pointer transition-colors"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[var(--nt-success)] shrink-0" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{copied ? copy.copiedLabel : copy.copySummaryLabel}</span>
                      </button>
                      {siteConfig.contactEmail && (
                        <a
                          href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(displayTitle)}&body=${encodeURIComponent(personalizedWhatsappText)}`}
                          className="inline-block font-semibold underline"
                        >
                          {siteConfig.contactEmail}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div
                  role="alert"
                  className="rounded-lg border border-[var(--nt-error)]/40 bg-[var(--nt-error-bg)] p-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-[var(--nt-text)]"
                >
                  <AlertCircle
                    className="h-4 w-4 text-[var(--nt-error)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>{errorDetail}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={status === 'submitting'}
                  className="flex-1"
                >
                  {status === 'submitting' ? copy.submittingLabel : copy.submitLabel}
                </Button>

                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackWhatsAppClick(
                        'quick_order_modal',
                        matchedOption?.slug || target.slug || 'general',
                        locale,
                      )
                    }
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#101B35] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1A2B52] dark:bg-[#16C7D9] dark:text-[#091122] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.whatsappButton}</span>
                  </a>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--nt-border)] text-center">
                <Link
                  to={fullFormHref}
                  onClick={closeQuickOrder}
                  className="text-xs font-medium text-[var(--nt-text-secondary)] hover:text-[#176BCE] dark:hover:text-[#16C7D9] hover:underline"
                >
                  {copy.fullFormLink}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
