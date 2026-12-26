import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

const api = vi.hoisted(() => ({ listPortfolios: vi.fn(), savePortfolio: vi.fn(), duplicatePortfolio: vi.fn(), deletePortfolio: vi.fn() }));
vi.mock('../services/api', () => api);
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { name: 'Test' }, logout: vi.fn() }) }));

function mount() { return render(<MemoryRouter><Dashboard /></MemoryRouter>); }
describe('Dashboard portfolio management', () => {
  beforeEach(() => { vi.clearAllMocks(); api.listPortfolios.mockResolvedValue({ portfolios: [{ _id: 'p1', title: 'One' }] }); });
  it('duplicates a portfolio and refreshes the list', async () => {
    api.listPortfolios.mockResolvedValueOnce({ portfolios: [{ _id: 'p1', title: 'One' }] }).mockResolvedValueOnce({ portfolios: [{ _id: 'p1', title: 'One' }, { _id: 'p2', title: 'Saved title' }] });
    api.duplicatePortfolio.mockResolvedValue({ portfolio: { _id: 'p2' } });
    mount();
    await screen.findByText('One');
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate One' }));
    await waitFor(() => expect(api.duplicatePortfolio).toHaveBeenCalledWith('p1'));
    await waitFor(() => expect(api.listPortfolios).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Saved title')).toBeInTheDocument();
  });
  it('confirms deletion, deletes and refreshes the list', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.deletePortfolio.mockResolvedValue({ success: true });
    mount(); await screen.findByText('One');
    fireEvent.click(screen.getByRole('button', { name: 'Delete One' }));
    await waitFor(() => expect(api.deletePortfolio).toHaveBeenCalledWith('p1'));
    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => expect(api.listPortfolios).toHaveBeenCalledTimes(2));
  });
  it('shows API errors for duplicate failures', async () => {
    api.duplicatePortfolio.mockRejectedValue(new Error('Cannot duplicate'));
    mount(); await screen.findByText('One');
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate One' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot duplicate');
  });
});
