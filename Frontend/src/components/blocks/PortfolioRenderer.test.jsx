import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PortfolioRenderer from './PortfolioRenderer.jsx';

const portfolio = {
  id: 'test-portfolio',
  title: 'Test portfolio',
  theme: { colors: { accent: '#2255aa', background: '#fff', text: '#222222' } },
  blocks: [
    { id: 'header', type: 'header', data: { name: 'Jordan Lee', headline: 'Design with intention', location: 'Toronto, Canada' } },
    { id: 'about', type: 'about', data: { title: 'About Jordan', description: 'I make useful digital products.' } },
    { id: 'skills', type: 'skills', data: { title: 'Capabilities', items: ['Research', 'Prototyping'] } },
    { id: 'projects', type: 'projects', data: { title: 'Selected projects', items: [{ id: 'one', name: 'Northstar', description: 'Planning made simple.' }] } },
    { id: 'experience', type: 'experience', data: { title: 'Experience', items: [{ id: 'role-one', company: 'Studio North', role: 'Lead Designer', startDate: '2023', endDate: 'Present' }] } },
    { id: 'contact', type: 'contact', data: { title: 'Let’s talk', email: 'jordan@example.com' } },
  ],
};

describe('PortfolioRenderer', () => {
  it('renders all six reusable block types', () => {
    const { container } = render(<PortfolioRenderer portfolio={portfolio} />);

    expect(screen.getByRole('navigation', { name: 'Portfolio navigation' })).toBeInTheDocument();
    for (const name of ['About', 'Skills', 'Projects', 'Experience', 'Contact']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
    expect(container.querySelectorAll('[data-block-type]')).toHaveLength(6);
  });

  it('renders Contact and Footer as separate sections with template-specific layout and content', () => {
    const { container } = render(<PortfolioRenderer portfolio={{ title: 'Published', blocks: [
      { id: 'contact-block', type: 'contact', data: { title: 'Contact me', description: 'Send a note', email: 'owner@example.com' } },
      { id: 'footer-block', type: 'footer', data: { templateId: 'footer-dark', brand: 'North Studio', copyright: 'Rights reserved.' } },
    ] }} />);
    expect(screen.getByRole('region', { name: 'Contact' })).toHaveTextContent('Send a note');
    expect(screen.getByRole('contentinfo', { name: 'Portfolio footer' })).toHaveClass('footer-template-footer-dark');
    expect(screen.getByText('North Studio')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-block-type="contact"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-block-type="footer"]')).toHaveLength(1);
  });

  it('renders different configured header templates and keeps legacy blocks on the default layout', () => {
    const { container } = render(<PortfolioRenderer portfolio={{ blocks: [
      { id: 'studio-nav', type: 'header', data: { templateId: 'nav-dark', name: 'Studio' } },
      { id: 'editorial', type: 'header', data: { templateId: 'hero-dark', headline: 'Editorial' } },
      { id: 'legacy', type: 'header', data: { headline: 'Legacy' } },
    ] }} />);
    expect(container.querySelector('#section-studio-nav .preview-banner')).toHaveClass('header-template-nav-dark');
    expect(container.querySelector('#section-studio-nav .sample-hero')).toBeNull();
    expect(container.querySelector('#section-editorial .sample-hero')).toHaveClass('header-template-hero-dark');
    expect(container.querySelector('#section-legacy .sample-hero')).toHaveClass('header-template-hero-split');
  });

  it('applies selected layout identifiers for every non-header template category', () => {
    const { container } = render(<PortfolioRenderer portfolio={{ blocks: [
      { id: 'about-template', type: 'about', data: { templateId: 'about-story' } },
      { id: 'skills-template', type: 'skills', data: { templateId: 'skills-grid' } },
      { id: 'projects-template', type: 'projects', data: { templateId: 'projects-grid' } },
      { id: 'experience-template', type: 'experience', data: { templateId: 'experience-list' } },
      { id: 'contact-template', type: 'contact', data: { templateId: 'contact-simple' } },
      { id: 'footer-template', type: 'footer', data: { templateId: 'footer-dark' } },
    ] }} />);
    for (const [id, className] of [
      ['about-template', 'about-template-about-story'],
      ['skills-template', 'skills-template-skills-grid'],
      ['projects-template', 'projects-template-projects-grid'],
      ['experience-template', 'experience-template-experience-list'],
      ['contact-template', 'contact-template-contact-simple'],
      ['footer-template', 'footer-template-footer-dark'],
    ]) expect(container.querySelector(`#section-${id} .${className}`)).toBeInTheDocument();
  });

  it('renders the content belonging to each block', () => {
    render(<PortfolioRenderer portfolio={portfolio} />);

    expect(screen.getByText('Jordan Lee')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Design with intention' })).toBeInTheDocument();
    expect(screen.getByText('I make useful digital products.')).toBeInTheDocument();
    expect(screen.getByText('Research')).toBeInTheDocument();
    expect(screen.getByText('Northstar')).toBeInTheDocument();
    expect(screen.getByText('Lead Designer')).toBeInTheDocument();
    expect(screen.getByText('jordan@example.com')).toBeInTheDocument();
  });

  it('uses portfolio.blocks order as the rendered order', () => {
    const reordered = { ...portfolio, blocks: [portfolio.blocks[3], portfolio.blocks[0], portfolio.blocks[5]] };
    const { container } = render(<PortfolioRenderer portfolio={reordered} />);
    const renderedIds = [...container.querySelectorAll('[data-block-id]')].map((element) => element.dataset.blockId);

    expect(renderedIds).toEqual(['projects', 'header', 'contact']);
  });

  it('renders duplicate-ID blocks without duplicate React keys or data loss', () => {
    const duplicateIdPortfolio = {
      ...portfolio,
      blocks: [
        { id: 'duplicate', type: 'about', data: { title: 'First duplicate', description: 'First block remains visible.' } },
        { id: 'duplicate', type: 'about', data: { title: 'Second duplicate', description: 'Second block remains visible.' } },
      ],
    };
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<PortfolioRenderer portfolio={duplicateIdPortfolio} />);

    expect(screen.getByRole('heading', { name: 'First duplicate' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Second duplicate' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-block-id="duplicate"]')).toHaveLength(2);
    expect(consoleError.mock.calls.flat().join(' ')).not.toContain('same key');
    consoleError.mockRestore();
  });

  it('shows a safe fallback for unknown block types', () => {
    render(<PortfolioRenderer portfolio={{ blocks: [{ id: 'future', type: 'future-widget', data: {} }] }} />);

    expect(screen.getByRole('note')).toHaveTextContent('Unsupported portfolio block: future-widget.');
  });

  it('shows an empty state when blocks is an empty array', () => {
    render(<PortfolioRenderer portfolio={{ blocks: [] }} />);

    expect(screen.getByRole('status')).toHaveTextContent('This portfolio has no sections yet.');
  });

  it('renders semantic section navigation and valid email links, omitting missing destinations', () => {
    const { rerender } = render(<PortfolioRenderer portfolio={{ blocks: [
      { id: 'hero', type: 'header', data: { name: 'A' } },
      { id: 'about-real', type: 'about', data: {} },
      { id: 'projects-real', type: 'projects', data: {} },
      { id: 'contact-real', type: 'contact', data: { email: 'hello@example.com' } },
    ] }} />);
    expect(screen.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '#section-projects-real');
    expect(screen.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('href', '#section-about-real');
    expect(screen.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('href', '#section-contact-real');
    expect(screen.getByRole('link', { name: /Explore my work/ })).toHaveAttribute('href', '#section-projects-real');
    expect(screen.getByRole('link', { name: 'About me' })).toHaveAttribute('href', '#section-about-real');
    expect(screen.getByRole('link', { name: 'Let’s talk' })).toHaveAttribute('href', 'mailto:hello@example.com');
    expect(screen.getByRole('link', { name: 'hello@example.com' })).toHaveAttribute('href', "mailto:hello@example.com?subject=Let's%20connect");
    expect(screen.getByRole('link', { name: 'Say hello to hello@example.com' })).toHaveAttribute('href', "mailto:hello@example.com?subject=Let's%20connect");
    rerender(<PortfolioRenderer portfolio={{ blocks: [{ id: 'hero', type: 'header', data: {} }, { id: 'contact', type: 'contact', data: { email: 'bad' } }] }} />);
    expect(screen.queryByRole('link', { name: 'Work' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Say hello|Let’s talk/ })).not.toBeInTheDocument();
  });

  it('handles missing or malformed portfolio and block data without crashing', () => {
    const malformed = {
      blocks: [
        { id: 'header-no-data', type: 'header' },
        { id: 'skills-bad-items', type: 'skills', data: { title: 'Skills with bad items', items: 'not-a-list' } },
        { id: 'about-bad-data', type: 'about', data: 'not-an-object' },
        null,
      ],
    };
    const { container, rerender } = render(<PortfolioRenderer portfolio={malformed} />);

    expect(screen.getByRole('heading', { name: 'Thoughtful design for a changing world.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Skills with bad items' })).toBeInTheDocument();
    expect(screen.getByText('Add a short introduction to share your background and approach.')).toBeInTheDocument();
    expect(screen.getAllByRole('note')).toHaveLength(1);

    rerender(<PortfolioRenderer portfolio={{ blocks: 'not-an-array' }} />);
    expect(within(container).getByRole('status')).toBeInTheDocument();
  });

  it('applies layout templates, color schemes, and fonts while safely defaulting partial themes', () => {
    const themedPortfolio = {
      ...portfolio,
      theme: {
        template: 'editorial',
        colors: { scheme: 'midnight', accent: '#8b5cf6', background: '#0f1117', text: '#f4f6fb' },
        fonts: { preset: 'editorial', heading: 'Playfair Display', body: 'Source Sans 3' },
      },
    };
    const { container, rerender } = render(<PortfolioRenderer portfolio={themedPortfolio} />);
    const page = container.querySelector('.portfolio-page');

    expect(page).toHaveAttribute('data-template', 'editorial');
    expect(page).toHaveAttribute('data-theme-mode', 'dark');
    expect(page).toHaveStyle('--portfolio-accent: #8b5cf6');
    expect(page).toHaveStyle('--portfolio-background: #0f1117');
    expect(page).toHaveStyle('--portfolio-text: #f4f6fb');
    expect(page.style.getPropertyValue('--portfolio-font-heading')).toContain('Playfair Display');
    expect(page.style.getPropertyValue('--portfolio-font-body')).toContain('Source Sans 3');

    rerender(<PortfolioRenderer portfolio={{ ...portfolio, theme: { template: 'unknown', colors: { accent: 'bad-color' }, fonts: { heading: 'Unknown' } } }} />);
    expect(page).toHaveAttribute('data-template', 'classic');
    expect(page).toHaveAttribute('data-theme-mode', 'light');
    expect(page).toHaveStyle('--portfolio-accent: #1688e8');
  });
});
