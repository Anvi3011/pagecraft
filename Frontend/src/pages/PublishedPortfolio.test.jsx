import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublishedPortfolio from './PublishedPortfolio';

const api = vi.hoisted(() => ({ getPublicPortfolio: vi.fn() }));
vi.mock('../services/api', () => ({ getPublicPortfolio: api.getPublicPortfolio }));

function mount() { return render(<MemoryRouter initialEntries={['/published/demo']}><Routes><Route path="/published/:slug" element={<PublishedPortfolio />} /></Routes></MemoryRouter>); }
describe('public portfolio page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders published content through the renderer and offers browser PDF export', async () => {
    api.getPublicPortfolio.mockResolvedValue({ portfolio: { title: 'Taylor portfolio', blocks: [{ id: 'about-1', type: 'about', data: { title: 'About Taylor', description: 'Product designer' } }], theme: {} } });
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    mount();
    expect(await screen.findByRole('heading', { name: 'About Taylor' })).toBeInTheDocument();
    expect(screen.getByText('Taylor portfolio')).toBeInTheDocument();
    expect(api.getPublicPortfolio).toHaveBeenCalledWith('demo');
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save PDF' }));
    expect(print).toHaveBeenCalledTimes(1);
    print.mockRestore();
  });

  it('shows a safe unavailable state for missing or unpublished portfolios', async () => {
    api.getPublicPortfolio.mockRejectedValue(new Error('not found'));
    mount();
    expect(await screen.findByRole('heading', { name: 'This portfolio is unavailable.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Visit Pagecraft' })).toHaveAttribute('href', '/');
  });

  it('renders Contact and Footer separately on the public page', async () => {
    api.getPublicPortfolio.mockResolvedValue({ portfolio: { title: 'Taylor portfolio', theme: {}, blocks: [
      { id: 'contact-1', type: 'contact', data: { title: 'Reach Taylor', description: 'Available for projects', email: 'taylor@example.com' } },
      { id: 'footer-1', type: 'footer', data: { templateId: 'footer-dark', brand: 'Taylor Studio', copyright: 'Thanks for visiting.' } },
    ] } });
    mount();
    expect(await screen.findByRole('region', { name: 'Contact' })).toHaveTextContent('Available for projects');
    expect(screen.getByRole('contentinfo', { name: 'Portfolio footer' })).toHaveClass('footer-template-footer-dark');
    expect(screen.getByText('Taylor Studio')).toBeInTheDocument();
  });
});
