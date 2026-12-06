import {ChevronLeft, ChevronRight, ImageOff, Pause, Play} from 'lucide-react';
import {KeyboardEvent, useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {resolveMediaUrl} from '../config/site';
import {getPortfolioBySlug} from '../content/portfolio';
import {getProductBySlug} from '../content/products';
import {getServiceBySlug} from '../content/services';
import {useLocale} from '../i18n/LocaleContext';
import {cn} from '../utils/cn';
import {ROUTE_SEGMENTS} from '../utils/routes';

type SlideKind = 'service' | 'project';

interface HeroSlideItem {
  id: string;
  indexLabel: string;
  kind: SlideKind;
  categoryLabel: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  ctaLabel: string;
}

const AUTOPLAY_INTERVAL_MS = 5000;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function HeroShowcaseSlider() {
  const {locale, dir, t, to} = useLocale();
  const showcaseText = t.pages.home.heroShowcase;

  const slides: HeroSlideItem[] = useMemo(() => {
    const biService = getServiceBySlug('data-business-intelligence');
    const arqamyProduct = getProductBySlug('arqamy-accounting-mobile-app');
    const excelService = getServiceBySlug('excel-solutions-automation');
    const portalProject = getPortfolioBySlug('b2b-catalog-inquiry-web-portal');
    const aiService = getServiceBySlug('ai-digital-automation');

    const items: HeroSlideItem[] = [];

    if (biService) {
      const copy = biService.content[locale];
      items.push({
        id: biService.slug,
        indexLabel: '01',
        kind: 'service',
        categoryLabel: copy.shortTitle,
        title: copy.title,
        description: copy.summary,
        image: biService.image,
        imageAlt: copy.imageAlt,
        href: to(`${ROUTE_SEGMENTS.services}/${biService.slug}`),
        ctaLabel: showcaseText.exploreService,
      });
    }

    if (arqamyProduct) {
      const copy = arqamyProduct.content[locale];
      items.push({
        id: arqamyProduct.slug,
        indexLabel: '02',
        kind: 'project',
        categoryLabel: locale === 'ar' ? 'تطبيق جوال · Google Play' : 'Mobile App · Google Play',
        title: copy.name,
        description: copy.shortDescription,
        image: arqamyProduct.image,
        imageAlt: copy.imageAlt,
        href: to(`${ROUTE_SEGMENTS.store}/${arqamyProduct.slug}`),
        ctaLabel: showcaseText.exploreProject,
      });
    }

    if (excelService) {
      const copy = excelService.content[locale];
      items.push({
        id: excelService.slug,
        indexLabel: '03',
        kind: 'service',
        categoryLabel: copy.shortTitle,
        title: copy.title,
        description: copy.summary,
        image: excelService.image,
        imageAlt: copy.imageAlt,
        href: to(`${ROUTE_SEGMENTS.services}/${excelService.slug}`),
        ctaLabel: showcaseText.exploreService,
      });
    }

    if (portalProject) {
      const copy = portalProject.content[locale];
      items.push({
        id: portalProject.slug,
        indexLabel: '04',
        kind: 'project',
        categoryLabel: copy.category,
        title: copy.title,
        description: copy.shortDescription,
        image: portalProject.image,
        imageAlt: copy.imageAlt,
        href: to(`${ROUTE_SEGMENTS.portfolio}/${portalProject.slug}`),
        ctaLabel: showcaseText.exploreProject,
      });
    }

    if (aiService) {
      const copy = aiService.content[locale];
      items.push({
        id: aiService.slug,
        indexLabel: '05',
        kind: 'service',
        categoryLabel: copy.shortTitle,
        title: copy.title,
        description: copy.summary,
        image: aiService.image,
        imageAlt: copy.imageAlt,
        href: to(`${ROUTE_SEGMENTS.services}/${aiService.slug}`),
        ctaLabel: showcaseText.exploreService,
      });
    }

    return items.slice(0, 5);
  }, [locale, showcaseText, to]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(() => prefersReducedMotion());
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (totalSlides <= 1 || isPaused || isHoveredOrFocused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [totalSlides, isPaused, isHoveredOrFocused]);

  const goToSlide = (index: number) => {
    if (totalSlides === 0) return;
    const normalized = ((index % totalSlides) + totalSlides) % totalSlides;
    setActiveIndex(normalized);
  };

  const handlePrevious = () => goToSlide(safeIndex - 1);
  const handleNext = () => goToSlide(safeIndex + 1);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (dir === 'rtl') {
        handlePrevious();
      } else {
        handleNext();
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (dir === 'rtl') {
        handleNext();
      } else {
        handlePrevious();
      }
    }
  };

  if (!activeSlide) {
    return null;
  }

  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;
  const activeKindLabel =
    activeSlide.kind === 'service' ? showcaseText.serviceTypeLabel : showcaseText.projectTypeLabel;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={showcaseText.regionLabel}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocus={() => setIsHoveredOrFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHoveredOrFocused(false);
        }
      }}
      className="w-full overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[#101B35] text-white flex flex-col justify-between"
    >
      {/* Top Bar: Slide Counter & Controls */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-6">
        <div
          aria-live="polite"
          className="flex items-center gap-2 text-xs font-semibold text-slate-200 whitespace-nowrap"
        >
          <span className="text-[#16C7D9] tabular-nums">
            {activeSlide.indexLabel} / 0{totalSlides}
          </span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span>{activeKindLabel}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? showcaseText.resumeAutoplay : showcaseText.pauseAutoplay}
            aria-pressed={isPaused}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#16C7D9] hover:text-white focus-visible:outline-2 focus-visible:outline-[#16C7D9]"
          >
            {isPaused ? (
              <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handlePrevious}
            aria-label={showcaseText.previousSlide}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#16C7D9] hover:text-white focus-visible:outline-2 focus-visible:outline-[#16C7D9]"
          >
            <PrevIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={showcaseText.nextSlide}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#16C7D9] hover:text-white focus-visible:outline-2 focus-visible:outline-[#16C7D9]"
          >
            <NextIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Sliding Track Viewport */}
      <div dir="ltr" className="overflow-hidden">
        <div
          data-testid="hero-showcase-track"
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={{
            transform: safeIndex === 0 ? 'translate3d(0%, 0, 0)' : `translate3d(-${safeIndex * 100}%, 0, 0)`,
          }}
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === safeIndex;
            const kindLabel =
              slide.kind === 'service'
                ? showcaseText.serviceTypeLabel
                : showcaseText.projectTypeLabel;
            const imageFailed = Boolean(failedImages[slide.id]);

            return (
              <div
                key={slide.id}
                dir={dir}
                aria-hidden={!isCurrent}
                className="w-full shrink-0 flex flex-col"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#091122]">
                  {imageFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
                      <ImageOff className="h-6 w-6" aria-hidden="true" />
                      <span className="text-xs font-medium">{slide.title}</span>
                    </div>
                  ) : (
                    <img
                      src={resolveMediaUrl(slide.image)}
                      alt={slide.imageAlt}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [slide.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101B35] via-[#101B35]/30 to-transparent"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 px-5 pb-5 pt-4 sm:px-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span className="font-semibold text-[#16C7D9]">{kindLabel}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="truncate">{slide.categoryLabel}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white leading-snug line-clamp-2">
                      {slide.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-300 line-clamp-2">
                      {slide.description}
                    </p>
                  </div>

                  <div className="pt-1">
                    <Link
                      to={slide.href}
                      tabIndex={isCurrent ? 0 : -1}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16C7D9] transition-colors hover:text-[#3BD6E6] hover:underline whitespace-nowrap"
                    >
                      <span>{slide.ctaLabel}</span>
                      <NextIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5-View Selector Bar */}
      <div className="grid grid-cols-5 gap-2 border-t border-white/10 px-5 py-3.5 sm:px-6">
        {slides.map((slide, idx) => {
          const isCurrent = idx === safeIndex;
          const kindLabel =
            slide.kind === 'service'
              ? showcaseText.serviceTypeLabel
              : showcaseText.projectTypeLabel;

          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`${showcaseText.viewLabelPrefix} ${slide.indexLabel} / 0${totalSlides}: ${slide.title} (${kindLabel})`}
              className={cn(
                'group flex min-h-[44px] flex-col items-start justify-center gap-1.5 rounded-md px-2.5 py-2 text-start transition-colors focus-visible:outline-2 focus-visible:outline-[#16C7D9]',
                isCurrent
                  ? 'bg-white/12 text-white'
                  : 'bg-white/[0.03] text-slate-300 hover:bg-white/8 hover:text-white',
              )}
            >
              <span
                className={cn(
                  'h-1 w-full rounded-full transition-colors',
                  isCurrent ? 'bg-[#16C7D9]' : 'bg-white/20 group-hover:bg-white/40',
                )}
              />
              <span className="text-xs font-bold tabular-nums whitespace-nowrap">
                {slide.indexLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
