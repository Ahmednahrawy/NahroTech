import {ArrowLeft, ArrowRight, Check} from 'lucide-react';
import {useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {SeoHead} from '../components/SeoHead';
import {Breadcrumbs} from '../components/ui/Breadcrumbs';
import {Button} from '../components/ui/Button';
import {Container} from '../components/ui/Container';
import {MediaFrame} from '../components/ui/MediaFrame';
import {getServiceBySlug} from '../content/services';
import {
  BusinessSizeId,
  FUNCTION_OPTIONS,
  FunctionId,
  INDUSTRY_OPTIONS,
  IndustryId,
  SIZE_OPTIONS,
  SOLUTIONS,
} from '../content/solutions';
import {useOrderModal} from '../context/OrderModalContext';
import {useLocale} from '../i18n/LocaleContext';
import {cn} from '../utils/cn';
import {ROUTE_SEGMENTS} from '../utils/routes';

export function SolutionsPage() {
  const {locale, t, to} = useLocale();
  const {openQuickOrder} = useOrderModal();
  const [searchParams] = useSearchParams();

  const initialIndustry = searchParams.get('industry') as IndustryId | null;
  const validInitialIndustry = INDUSTRY_OPTIONS.some((i) => i.id === initialIndustry)
    ? initialIndustry
    : 'all';

  const [selectedIndustry, setSelectedIndustry] = useState<IndustryId | 'all'>(
    validInitialIndustry || 'all',
  );
  const [selectedFunction, setSelectedFunction] = useState<FunctionId | 'all'>('all');
  const [selectedSize, setSelectedSize] = useState<BusinessSizeId | 'all'>('all');

  const filteredSolutions = useMemo(() => {
    return SOLUTIONS.filter((item) => {
      if (selectedIndustry !== 'all' && !item.industries.includes(selectedIndustry)) {
        return false;
      }
      if (selectedFunction !== 'all' && !item.functions.includes(selectedFunction)) {
        return false;
      }
      if (selectedSize !== 'all' && !item.sizes.includes(selectedSize)) {
        return false;
      }
      return true;
    });
  }, [selectedIndustry, selectedFunction, selectedSize]);

  const hasFilters =
    selectedIndustry !== 'all' || selectedFunction !== 'all' || selectedSize !== 'all';

  const resetFilters = () => {
    setSelectedIndustry('all');
    setSelectedFunction('all');
    setSelectedSize('all');
  };

  return (
    <>
      <SeoHead
        title={t.pages.solutions.title}
        description={t.pages.solutions.description}
        locale={locale}
      />

      <section className="border-b border-[var(--nt-border)] bg-[var(--nt-surface)] py-12 sm:py-16">
        <Container>
          <Breadcrumbs
            items={[
              {label: t.nav.home, to: to(ROUTE_SEGMENTS.home)},
              {label: t.nav.solutions},
            ]}
          />
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--nt-text)]">
              {t.pages.solutions.heading}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--nt-text-secondary)]">
              {t.pages.solutions.subheading}
            </p>
          </div>
        </Container>
      </section>

      {/* Compact Filters Section */}
      <section className="border-b border-[var(--nt-border)] bg-[var(--nt-bg)] py-6">
        <Container className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedIndustry('all')}
              className={cn(
                'min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border',
                selectedIndustry === 'all'
                  ? 'bg-[#176BCE] text-white border-[#176BCE]'
                  : 'bg-[var(--nt-surface)] text-[var(--nt-text-secondary)] border-[var(--nt-border)] hover:text-[var(--nt-text)]',
              )}
            >
              {t.pages.solutions.allIndustries}
            </button>
            {INDUSTRY_OPTIONS.map((industry) => (
              <button
                key={industry.id}
                type="button"
                onClick={() => setSelectedIndustry(industry.id)}
                className={cn(
                  'min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border',
                  selectedIndustry === industry.id
                    ? 'bg-[#176BCE] text-white border-[#176BCE]'
                    : 'bg-[var(--nt-surface)] text-[var(--nt-text-secondary)] border-[var(--nt-border)] hover:text-[var(--nt-text)]',
                )}
              >
                {industry.content[locale].name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="solutions-function-filter"
                className="text-xs font-semibold text-[var(--nt-text-muted)] whitespace-nowrap"
              >
                {t.pages.solutions.filterFunction}:
              </label>
              <select
                id="solutions-function-filter"
                value={selectedFunction}
                onChange={(e) => setSelectedFunction(e.target.value as FunctionId | 'all')}
                className="min-h-[40px] rounded-lg border border-[var(--nt-border-strong)] bg-[var(--nt-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nt-text)] focus:border-[#176BCE] focus:outline-none"
              >
                <option value="all">{t.pages.solutions.allFunctions}</option>
                {FUNCTION_OPTIONS.map((fn) => (
                  <option key={fn.id} value={fn.id}>
                    {fn.label[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="solutions-size-filter"
                className="text-xs font-semibold text-[var(--nt-text-muted)] whitespace-nowrap"
              >
                {t.pages.solutions.filterSize}:
              </label>
              <select
                id="solutions-size-filter"
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value as BusinessSizeId | 'all')}
                className="min-h-[40px] rounded-lg border border-[var(--nt-border-strong)] bg-[var(--nt-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nt-text)] focus:border-[#176BCE] focus:outline-none"
              >
                <option value="all">{t.pages.solutions.allSizes}</option>
                {SIZE_OPTIONS.map((size) => (
                  <option key={size.id} value={size.id}>
                    {size.label[locale]}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                {t.actions.clearFilters}
              </Button>
            )}
          </div>
        </Container>
      </section>

      {/* Filtered Solutions Grid */}
      <section className="py-12 sm:py-16">
        <Container>
          {filteredSolutions.length === 0 ? (
            <div className="rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)] p-10 text-center space-y-4">
              <p className="text-base text-[var(--nt-text-secondary)]">
                {t.pages.solutions.noMatches}
              </p>
              <Button variant="outline" size="md" onClick={resetFilters}>
                {t.actions.clearFilters}
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {filteredSolutions.map((item) => {
                const copy = item.content[locale];
                const industryLabels = item.industries
                  .map((id) => INDUSTRY_OPTIONS.find((opt) => opt.id === id)?.content[locale].name)
                  .filter(Boolean)
                  .join(' · ');
                const functionLabels = item.functions
                  .map((id) => FUNCTION_OPTIONS.find((opt) => opt.id === id)?.label[locale])
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)]"
                  >
                    <div>
                      <MediaFrame src={item.image} alt={copy.imageAlt} />
                      <div className="p-6 sm:p-7 space-y-4">
                        <p className="text-xs font-medium text-[var(--nt-text-muted)]">
                          {industryLabels} <span aria-hidden="true">/</span> {functionLabels}
                        </p>

                        <h2 className="text-xl font-bold text-[var(--nt-text)]">{copy.title}</h2>

                        <div className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--nt-text-muted)]">
                            {t.pages.solutions.challengeLabel}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                            {copy.challenge}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--nt-text-muted)]">
                            {t.pages.solutions.solutionLabel}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--nt-text-secondary)]">
                            {copy.solution}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--nt-text-muted)]">
                            {t.pages.solutions.outcomesLabel}
                          </h3>
                          <ul className="space-y-1.5 text-sm text-[var(--nt-text-secondary)]">
                            {copy.outcomes.map((outcome) => (
                              <li key={outcome} className="flex items-start gap-2">
                                <Check
                                  className="h-4 w-4 mt-0.5 text-[#176BCE] dark:text-[#16C7D9] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{outcome}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 border-t border-[var(--nt-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[var(--nt-text-muted)]">
                          {t.pages.solutions.relatedServicesLabel}
                        </p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold">
                          {item.relatedServiceSlugs.map((slug) => {
                            const srv = getServiceBySlug(slug);
                            if (!srv) return null;
                            return (
                              <Link
                                key={slug}
                                to={to(`${ROUTE_SEGMENTS.services}/${slug}`)}
                                className="text-[#176BCE] dark:text-[#16C7D9] hover:underline"
                              >
                                {srv.content[locale].shortTitle}
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          openQuickOrder({
                            kind: 'service',
                            slug: item.relatedServiceSlugs[0],
                            title: copy.title,
                            priceLabel: industryLabels,
                            whatsappMessage: `${t.consent.floatingWhatsappPortfolioPrefix} ${copy.title}`,
                          })
                        }
                      >
                        {t.quickOrder.ctaSimilar}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
