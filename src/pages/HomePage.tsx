import {ArrowLeft, ArrowRight, ExternalLink, ShoppingBag} from 'lucide-react';
import {Link} from 'react-router-dom';
import {HeroShowcaseSlider} from '../components/HeroShowcaseSlider';
import {SeoHead, buildOrganizationJsonLd} from '../components/SeoHead';
import {ServiceIcon} from '../components/ServiceIcon';
import {Button, LinkButton} from '../components/ui/Button';
import {Container} from '../components/ui/Container';
import {MediaFrame} from '../components/ui/MediaFrame';
import {PORTFOLIO_ITEMS} from '../content/portfolio';
import {PRODUCT_CATEGORIES, PRODUCTS} from '../content/products';
import {SERVICES, getServiceBySlug} from '../content/services';
import {useOrderModal} from '../context/OrderModalContext';
import {useLocale} from '../i18n/LocaleContext';
import {ROUTE_SEGMENTS} from '../utils/routes';

export function HomePage() {
  const {locale, dir, t, to} = useLocale();
  const {openQuickOrder} = useOrderModal();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const featuredPortfolio = PORTFOLIO_ITEMS.filter((item) => item.featured).slice(0, 3);
  const featuredProducts = PRODUCTS.filter((p) => p.readyForSale && p.featured).slice(0, 3);

  return (
    <>
      <SeoHead
        title={t.pages.home.title}
        description={t.pages.home.description}
        locale={locale}
        structuredData={buildOrganizationJsonLd()}
      />

      {/* 1. Hero + 5-View Sliding Showcase */}
      <section className="border-b border-[var(--nt-border)] bg-[var(--nt-surface)]">
        <Container className="py-12 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-semibold tracking-wide text-[#176BCE] dark:text-[#16C7D9]">
                {t.pages.home.eyebrow}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold tracking-tight leading-[1.1] text-[var(--nt-text)]">
                {t.pages.home.headline}
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--nt-text-secondary)]">
                {t.pages.home.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  size="lg"
                  variant="primary"
                  onClick={() => openQuickOrder({kind: 'general'})}
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.quickOrder.ctaHeader}</span>
                </Button>
                <LinkButton to={to(ROUTE_SEGMENTS.store)} size="lg" variant="outline">
                  <span>{t.actions.exploreProducts}</span>
                  <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <HeroShowcaseSlider />
            </div>
          </div>

          {/* Simple 3-Step Ordering Bar */}
          <div className="mt-12 grid gap-4 border-t border-[var(--nt-border)] pt-8 md:grid-cols-3">
            {t.pages.home.howItWorks.map((step) => (
              <div key={step.step} className="flex items-start gap-3">
                <span className="text-sm font-bold text-[#176BCE] dark:text-[#16C7D9] tabular-nums shrink-0 mt-0.5">
                  {step.step}
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[var(--nt-text)]">{step.title}</p>
                  <p className="text-xs leading-relaxed text-[var(--nt-text-secondary)]">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. Core Services with Direct Order Action */}
      <section className="py-14 sm:py-18">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nt-text)]">
                {t.pages.home.servicesTitle}
              </h2>
              <p className="text-base text-[var(--nt-text-secondary)]">
                {t.pages.home.servicesSubtitle}
              </p>
            </div>
            <LinkButton to={to(ROUTE_SEGMENTS.services)} variant="outline" size="md">
              <span>{t.actions.viewServices}</span>
              <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => {
              const copy = service.content[locale];
              return (
                <article
                  key={service.slug}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)] transition-colors hover:border-[#176BCE] dark:hover:border-[#16C7D9]"
                >
                  <div>
                    <Link to={to(`${ROUTE_SEGMENTS.services}/${service.slug}`)}>
                      <MediaFrame src={service.image} alt={copy.imageAlt} />
                    </Link>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#176BCE]/10 dark:bg-[#16C7D9]/15 text-[#176BCE] dark:text-[#16C7D9]">
                          <ServiceIcon name={service.iconName} />
                        </span>
                        <span className="text-xs font-bold text-[var(--nt-text-muted)] tabular-nums">
                          {service.order}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[var(--nt-text)]">
                        <Link
                          to={to(`${ROUTE_SEGMENTS.services}/${service.slug}`)}
                          className="hover:text-[#176BCE] dark:hover:text-[#16C7D9] transition-colors"
                        >
                          {copy.title}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                        {copy.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mx-6 mb-6 pt-4 border-t border-[var(--nt-border)] flex items-center justify-between gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        openQuickOrder({
                          kind: 'service',
                          slug: service.slug,
                          title: copy.title,
                          priceLabel: locale === 'ar' ? 'خدمة مخصصة' : 'Custom Scope',
                          whatsappMessage: copy.whatsappMessage,
                        })
                      }
                    >
                      {t.quickOrder.ctaService}
                    </Button>
                    <Link
                      to={to(`${ROUTE_SEGMENTS.services}/${service.slug}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#176BCE] dark:text-[#16C7D9] hover:underline whitespace-nowrap"
                    >
                      <span>{t.actions.viewServiceDetails}</span>
                      <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Ready-Made Products & Arqamy App (1-Click Order) */}
      <section className="border-t border-[var(--nt-border)] bg-[var(--nt-surface)] py-14 sm:py-18">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nt-text)]">
                {t.pages.home.featuredProductsTitle}
              </h2>
              <p className="text-base text-[var(--nt-text-secondary)]">
                {t.pages.home.featuredProductsSubtitle}
              </p>
            </div>
            <LinkButton to={to(ROUTE_SEGMENTS.store)} variant="outline" size="md">
              <span>{t.pages.home.viewAllProducts}</span>
              <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredProducts.map((product) => {
              const copy = product.content[locale];
              const categoryLabel =
                PRODUCT_CATEGORIES.find((c) => c.id === product.category)?.label[locale] || '';
              return (
                <article
                  key={product.slug}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[var(--nt-bg)]"
                >
                  <div>
                    <Link to={to(`${ROUTE_SEGMENTS.store}/${product.slug}`)}>
                      <MediaFrame src={product.image} alt={copy.imageAlt} />
                    </Link>
                    <div className="p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--nt-text-muted)]">
                        <span>{categoryLabel}</span>
                        {product.externalUrl && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#176BCE] dark:text-[#16C7D9]">
                              {t.pages.store.product.launchedOnGooglePlay}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-[var(--nt-text)]">
                        <Link
                          to={to(`${ROUTE_SEGMENTS.store}/${product.slug}`)}
                          className="hover:text-[#176BCE] dark:hover:text-[#16C7D9] transition-colors"
                        >
                          {copy.name}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                        {copy.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-4 border-t border-[var(--nt-border)] space-y-3">
                    <p className="text-xs font-semibold text-[var(--nt-text)] tabular-nums">
                      {copy.priceDisplay}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {product.externalUrl ? (
                        <a
                          href={product.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#176BCE] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1359AE] transition-colors whitespace-nowrap"
                        >
                          <span>Google Play</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() =>
                            openQuickOrder({
                              kind: 'product',
                              slug: product.slug,
                              title: copy.name,
                              priceLabel: copy.priceDisplay,
                              whatsappMessage: copy.whatsappInquiryMessage,
                            })
                          }
                        >
                          {t.quickOrder.ctaCard}
                        </Button>
                      )}
                      <Link
                        to={to(`${ROUTE_SEGMENTS.store}/${product.slug}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#176BCE] dark:text-[#16C7D9] hover:underline whitespace-nowrap"
                      >
                        <span>{t.pages.store.viewProductDetails}</span>
                        <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 4. Selected Work Examples (3 Focused Case Studies) */}
      <section className="border-t border-[var(--nt-border)] py-14 sm:py-18">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nt-text)]">
                {t.pages.home.featuredPortfolioTitle}
              </h2>
              <p className="text-base text-[var(--nt-text-secondary)]">
                {t.pages.home.featuredPortfolioSubtitle}
              </p>
            </div>
            <LinkButton to={to(ROUTE_SEGMENTS.portfolio)} variant="outline" size="md">
              <span>{t.pages.home.viewAllPortfolio}</span>
              <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredPortfolio.map((item) => {
              const copy = item.content[locale];
              const service = getServiceBySlug(item.serviceSlug);
              return (
                <article
                  key={item.slug}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)]"
                >
                  <div>
                    <Link to={to(`${ROUTE_SEGMENTS.portfolio}/${item.slug}`)}>
                      <MediaFrame src={item.image} alt={copy.imageAlt} />
                    </Link>
                    <div className="p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--nt-text-muted)]">
                        <span className="font-semibold text-[#176BCE] dark:text-[#16C7D9]">
                          {copy.statusLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{service?.content[locale].shortTitle || copy.category}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[var(--nt-text)]">
                        <Link
                          to={to(`${ROUTE_SEGMENTS.portfolio}/${item.slug}`)}
                          className="hover:text-[#176BCE] dark:hover:text-[#16C7D9] transition-colors"
                        >
                          {copy.title}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                        {copy.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-4 border-t border-[var(--nt-border)]">
                    <Link
                      to={to(`${ROUTE_SEGMENTS.portfolio}/${item.slug}`)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176BCE] dark:text-[#16C7D9] hover:underline"
                    >
                      <span>{t.pages.portfolio.viewCaseStudy}</span>
                      <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. Simple Order & Consultation CTA */}
      <section className="border-t border-[var(--nt-border)] bg-[#101B35] text-white py-14 sm:py-18">
        <Container>
          <div className="max-w-3xl space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t.pages.home.finalCtaTitle}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-slate-300">
              {t.pages.home.finalCtaBody}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="button"
                size="lg"
                variant="primary"
                onClick={() => openQuickOrder({kind: 'general'})}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.quickOrder.ctaHeader}</span>
              </Button>
              <LinkButton to={to(ROUTE_SEGMENTS.contact)} size="lg" variant="secondary">
                <span>{t.actions.contactUs}</span>
                <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
