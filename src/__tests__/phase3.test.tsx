import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import App from '../App';
import {INSIGHT_SLUGS} from '../content/insights';
import {PORTFOLIO_ITEMS} from '../content/portfolio';
import {PRODUCTS} from '../content/products';
import {PRERENDER_ROUTES} from '../routes';
import {web3FormsContactProvider} from '../services/contactService';

describe('Phase 3 Business Presentation', () => {
  it('registers all Portfolio, Store Product, and Insight routes in PRERENDER_ROUTES for EN and AR', () => {
    for (const item of PORTFOLIO_ITEMS) {
      expect(PRERENDER_ROUTES).toContain(`/en/portfolio/${item.slug}`);
      expect(PRERENDER_ROUTES).toContain(`/ar/portfolio/${item.slug}`);
    }
    for (const product of PRODUCTS.filter((p) => p.readyForSale)) {
      expect(PRERENDER_ROUTES).toContain(`/en/store/${product.slug}`);
      expect(PRERENDER_ROUTES).toContain(`/ar/store/${product.slug}`);
    }
    for (const slug of INSIGHT_SLUGS) {
      expect(PRERENDER_ROUTES).toContain(`/en/insights/${slug}`);
      expect(PRERENDER_ROUTES).toContain(`/ar/insights/${slug}`);
    }
  });

  it('renders simplified 5-link top navigation, 3-step order strip, Core Services, Digital Products, and Featured Portfolio on HomePage', () => {
    render(
      <MemoryRouter initialEntries={['/en']}>
        <App />
      </MemoryRouter>,
    );

    const mainNav = screen.getByRole('navigation', {name: 'Main navigation'});
    expect(within(mainNav).getAllByRole('link')).toHaveLength(5);
    expect(within(mainNav).getByRole('link', {name: 'Home'})).toBeInTheDocument();
    expect(within(mainNav).getByRole('link', {name: 'Services'})).toBeInTheDocument();
    expect(within(mainNav).getByRole('link', {name: 'Store'})).toBeInTheDocument();
    expect(within(mainNav).getByRole('link', {name: 'Portfolio'})).toBeInTheDocument();
    expect(within(mainNav).getByRole('link', {name: 'About'})).toBeInTheDocument();

    expect(screen.getByText('Choose a product or service')).toBeInTheDocument();
    expect(screen.getByText('Place a quick order')).toBeInTheDocument();
    expect(screen.getByText('Receive delivery or kickoff')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {level: 2, name: /Connected services for modern operations/i}),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {level: 2, name: /Ready-made digital products/i}),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {level: 2, name: /Featured portfolio & concept architectures/i}),
    ).toBeInTheDocument();

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', {name: 'Solutions'})).toBeInTheDocument();
    expect(within(footer).getByRole('link', {name: 'Insights'})).toBeInTheDocument();
    expect(within(footer).getByRole('link', {name: 'Contact'})).toBeInTheDocument();
  });

  it('displays Portfolio Concept Demonstration notice and supports multi-filtering', () => {
    render(
      <MemoryRouter initialEntries={['/en/portfolio']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/Concept demonstrations and architectural blueprints built by NahroTech/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {name: /Retail Margin & Multi-Branch Stock BI Architecture/i}),
    ).toBeInTheDocument();

    // Filter by Wholesale & Distribution
    fireEvent.click(screen.getByRole('button', {name: 'Wholesale & Distribution'}));
    expect(
      screen.queryByRole('heading', {name: /Retail Margin & Multi-Branch Stock BI Architecture/i}),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {name: /Wholesale Receivables, Credit Aging & Cash-Flow Workbook/i}),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Reset filters'}));
    expect(
      screen.getByRole('heading', {name: /Retail Margin & Multi-Branch Stock BI Architecture/i}),
    ).toBeInTheDocument();
  });

  it('renders the 5-part Case Study Detail page in Arabic RTL', () => {
    render(
      <MemoryRouter initialEntries={['/ar/portfolio/retail-margin-stock-bi-architecture']}>
        <App />
      </MemoryRouter>,
    );

    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('heading', {name: '1. مشكلة العمل'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: '2. المتطلبات'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: '3. الحل المقترح'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: '4. التنفيذ'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: '5. النتيجة وملاحظة النطاق'})).toBeInTheDocument();
  });

  it('renders Digital Store categories with manual MVP purchase flow and zero automated cart/checkout', () => {
    render(
      <MemoryRouter initialEntries={['/en/store']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/Direct MVP purchasing: Browse product specifications/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Add to cart/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Dashboards & Analytics'}));
    expect(
      screen.getByRole('heading', {name: /Executive Sales & Margin Power BI Starter Pack/i}),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {name: /SME Inventory & Cash-Flow Control Workbook/i}),
    ).not.toBeInTheDocument();
  });

  it('renders Product Detail specifications, FAQs, Quick Order CTA, and inquiry form link', () => {
    render(
      <MemoryRouter initialEntries={['/en/store/sme-cashflow-inventory-excel-kit']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', {name: /SME Inventory & Cash-Flow Control Workbook/i}),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Compatibility'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Requirements'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'License Information'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Frequently Asked Questions'})).toBeInTheDocument();

    expect(
      within(screen.getByRole('main')).getByRole('button', {name: 'Order Now'}),
    ).toBeInTheDocument();

    const inquiryLink = screen.getByRole('link', {name: /Request via Inquiry Form/i});
    expect(inquiryLink).toHaveAttribute(
      'href',
      '/en/contact?intent=product&product=sme-cashflow-inventory-excel-kit',
    );
  });

  it('renders Insights listing and parses bilingual Markdown articles cleanly', () => {
    render(
      <MemoryRouter initialEntries={['/ar/insights/clean-spreadsheet-architecture']}>
        <App />
      </MemoryRouter>,
    );

    expect(document.documentElement.dir).toBe('rtl');
    expect(
      screen.getByRole('heading', {level: 1, name: /لماذا تتعطل أغلب جداول الأعمال/i}),
    ).toBeInTheDocument();
    expect(document.querySelector('.nt-prose')).not.toBeNull();
  });

  it('renders visual work-example images with alt text on Services, ServiceDetail, Solutions, and Portfolio pages', () => {
    const servicesView = render(
      <MemoryRouter initialEntries={['/en/services']}>
        <App />
      </MemoryRouter>,
    );
    const serviceImages = servicesView.container.querySelectorAll('main img');
    expect(serviceImages.length).toBeGreaterThanOrEqual(6);
    serviceImages.forEach((img) => {
      expect(img.getAttribute('src')).toBeTruthy();
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(10);
    });
    servicesView.unmount();

    const detailView = render(
      <MemoryRouter initialEntries={['/en/services/web-design-development']}>
        <App />
      </MemoryRouter>,
    );
    const detailImages = detailView.container.querySelectorAll('main img');
    expect(detailImages.length).toBeGreaterThanOrEqual(2);
    expect(detailView.getByRole('heading', {name: 'Related Work Examples'})).toBeInTheDocument();
    detailView.unmount();

    const solutionsView = render(
      <MemoryRouter initialEntries={['/ar/solutions']}>
        <App />
      </MemoryRouter>,
    );
    expect(solutionsView.container.querySelectorAll('main img').length).toBeGreaterThanOrEqual(6);
    solutionsView.unmount();

    expect(PORTFOLIO_ITEMS).toHaveLength(6);
  });

  it('opens and closes full-resolution LightboxModal previews on Portfolio and Case Study pages', () => {
    const {unmount} = render(
      <MemoryRouter initialEntries={['/en/portfolio/b2b-catalog-inquiry-web-portal']}>
        <App />
      </MemoryRouter>,
    );

    const expandBtn = screen.getByRole('button', {name: /Expand work example image/i});
    fireEvent.click(expandBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Close image preview/i}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    unmount();

    const {unmount: unmountAbout} = render(
      <MemoryRouter initialEntries={['/en/about']}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByAltText(
        /Minimalist technology studio workspace with a laptop and tablet displaying system architecture diagrams/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {name: /Brand Identity & Logo Concepts/i}),
    ).not.toBeInTheDocument();

    const headerLogo = screen.getByRole('banner').querySelector('img');
    expect(headerLogo?.getAttribute('src')).toContain('assets/aistudio/image_ae0f6250.png');
    const footerLogo = screen.getByRole('contentinfo').querySelector('img');
    expect(footerLogo?.getAttribute('src')).toContain('assets/aistudio/image_ae0f6250.png');
    unmountAbout();
  });

  it('presents Arqamy mobile app launched on Google Play as a NahroTech product in EN and AR', () => {
    expect(PRERENDER_ROUTES).toContain('/en/store/arqamy-accounting-mobile-app');
    expect(PRERENDER_ROUTES).toContain('/ar/store/arqamy-accounting-mobile-app');

    const {unmount} = render(
      <MemoryRouter initialEntries={['/en/store/arqamy-accounting-mobile-app']}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', {level: 1, name: /Arqamy — Accounting & Expense Tracking Mobile App/i}),
    ).toBeInTheDocument();
    const playLink = screen.getByRole('link', {name: /Get Arqamy on Google Play/i});
    expect(playLink).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.nahro.arqamy',
    );
    unmount();

    const arView = render(
      <MemoryRouter initialEntries={['/ar/services/mobile-app-development']}>
        <App />
      </MemoryRouter>,
    );
    expect(arView.getByRole('heading', {name: /تطبيق جوال منشور من منتجات نحروتك/i})).toBeInTheDocument();
    expect(arView.getByRole('link', {name: /أرقامي \(Arqamy\)/i})).toBeInTheDocument();
    arView.unmount();
  });

  it('renders a 5-view dynamic Projects & Services sliding showcase in the HomePage hero (EN & AR)', () => {
    const enView = render(
      <MemoryRouter initialEntries={['/en']}>
        <App />
      </MemoryRouter>,
    );

    const carousel = screen.getByRole('region', {
      name: /Featured services and projects showcase/i,
    });
    const viewButtons = within(carousel).getAllByRole('button', {name: /^Show view/i});
    expect(viewButtons).toHaveLength(5);
    expect(viewButtons[0]).toHaveAttribute('aria-current', 'true');
    expect(within(carousel).getByText('01 / 05')).toBeInTheDocument();

    const track = screen.getByTestId('hero-showcase-track');
    expect(track.style.transform).toMatch(/translate3d\(0%/);

    // Advance to View 2 (Arqamy Mobile App Project)
    fireEvent.click(within(carousel).getByRole('button', {name: 'Next view'}));
    expect(viewButtons[1]).toHaveAttribute('aria-current', 'true');
    expect(within(carousel).getByText('02 / 05')).toBeInTheDocument();
    expect(track.style.transform).toMatch(/translate3d\(-100%/);

    // Jump directly to View 4 (B2B Web Portal Project)
    fireEvent.click(viewButtons[3]);
    expect(viewButtons[3]).toHaveAttribute('aria-current', 'true');
    expect(within(carousel).getByText('04 / 05')).toBeInTheDocument();
    expect(track.style.transform).toMatch(/translate3d\(-300%/);

    // Pause / Resume toggle
    const pauseBtn = within(carousel).getByRole('button', {name: /Pause automatic sliding/i});
    fireEvent.click(pauseBtn);
    expect(
      within(carousel).getByRole('button', {name: /Resume automatic sliding/i}),
    ).toBeInTheDocument();

    enView.unmount();

    const arView = render(
      <MemoryRouter initialEntries={['/ar']}>
        <App />
      </MemoryRouter>,
    );
    const arCarousel = arView.getByRole('region', {
      name: /معرض تفاعلي بين الخدمات والمشاريع المختارة/i,
    });
    expect(within(arCarousel).getAllByRole('button', {name: /^عرض الشريحة/i})).toHaveLength(5);
    expect(within(arCarousel).getByText('01 / 05')).toBeInTheDocument();
    arView.unmount();
  });

  it('opens QuickOrderModal from Header and Store cards, validates Name + Email/WhatsApp, and submits orders cleanly', async () => {
    const view = render(
      <MemoryRouter initialEntries={['/en/store']}>
        <App />
      </MemoryRouter>,
    );

    // 1. General Quick Order from Header
    fireEvent.click(within(screen.getByRole('banner')).getByRole('button', {name: 'Order Now'}));
    let dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', {name: 'Place a Quick Order'})).toBeInTheDocument();

    // Validate required fields on empty submit
    fireEvent.click(within(dialog).getByRole('button', {name: 'Confirm Order Request'}));
    expect(
      within(dialog).getByText(/Please choose a product or service to order/i),
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/Please enter your name/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Please enter a valid email address or phone\/WhatsApp number/i),
    ).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', {name: 'Close order window'}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 2. Direct Quick Product Order from a Store product card
    const productCard = screen
      .getByRole('heading', {name: /SME Inventory & Cash-Flow Control Workbook/i})
      .closest('article')!;
    fireEvent.click(within(productCard).getByRole('button', {name: 'Order Now'}));

    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', {name: 'Quick Product Order'})).toBeInTheDocument();
    expect(
      within(dialog).getByText(/SME Inventory & Cash-Flow Control Workbook/i),
    ).toBeInTheDocument();

    // Fill Name + WhatsApp phone number (no email required)
    fireEvent.change(within(dialog).getByLabelText(/Your Name/i), {
      target: {value: 'Salma Hassan'},
    });
    fireEvent.change(within(dialog).getByLabelText(/Email or WhatsApp Number/i), {
      target: {value: '+201012345678'},
    });
    fireEvent.change(within(dialog).getByLabelText(/Brief Note/i), {
      target: {value: 'Multi-branch Excel copy needed'},
    });

    // Without key, reports not_configured honestly + exposes Copy Order Details helper
    fireEvent.click(within(dialog).getByRole('button', {name: 'Confirm Order Request'}));
    await waitFor(() => {
      expect(
        within(dialog).getByText(/Direct delivery key not configured yet/i),
      ).toBeInTheDocument();
      expect(within(dialog).getByRole('button', {name: 'Copy Order Details'})).toBeInTheDocument();
    });

    // Mock successful submission and verify payload + success confirmation
    const spy = vi
      .spyOn(web3FormsContactProvider, 'submitInquiry')
      .mockResolvedValueOnce({ok: true});

    fireEvent.click(within(dialog).getByRole('button', {name: 'Confirm Order Request'}));
    await waitFor(() => {
      expect(within(dialog).getByText(/Order request received/i)).toBeInTheDocument();
    });

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Salma Hassan',
        email: 'whatsapp-order@nahrotech.com',
        intent: 'product',
        service: 'SME Inventory & Cash-Flow Control Workbook',
      }),
    );
    spy.mockRestore();
    view.unmount();

    // 3. ContactPage with ?intent=product&product=... shows readable product title & hides project Budget field
    render(
      <MemoryRouter
        initialEntries={['/en/contact?intent=product&product=sme-cashflow-inventory-excel-kit']}
      >
        <App />
      </MemoryRouter>,
    );
    expect(screen.queryByLabelText(/Estimated Budget Range/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Project or Inquiry Description/i)).toHaveValue(
      'I would like to inquire about the digital product: SME Inventory & Cash-Flow Control Workbook',
    );
  });

  it('triggers QuickOrderModal cleanly from Portfolio cards and CaseStudyDetail CTAs', () => {
    const portfolioView = render(
      <MemoryRouter initialEntries={['/en/portfolio']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText(/Service:/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Technology:/i)).toBeInTheDocument();

    const firstOrderSimilar = screen.getAllByRole('button', {name: 'Order Similar'})[0];
    fireEvent.click(firstOrderSimilar);
    let dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', {name: 'Quick Service Order'})).toBeInTheDocument();
    portfolioView.unmount();

    const caseStudyView = render(
      <MemoryRouter initialEntries={['/en/portfolio/retail-margin-stock-bi-architecture']}>
        <App />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getAllByRole('button', {name: /Request a Similar Project/i})[0]);
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', {name: 'Quick Service Order'})).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Retail Margin & Multi-Branch Stock BI Architecture/i),
    ).toBeInTheDocument();
    caseStudyView.unmount();
  });
});
