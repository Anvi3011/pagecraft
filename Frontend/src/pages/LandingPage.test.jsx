import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LandingPage from './LandingPage';

describe('LandingPage', () => {
  it('links to real product sections and account routes without fabricated testimonials', () => {
    render(<MemoryRouter><LandingPage /></MemoryRouter>);
    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(navigation.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '#features');
    expect(navigation.getByRole('link', { name: 'How it works' }).getAttribute('href')).toBe('#how-it-works');
    expect(screen.getByRole('link', { name: 'Start building' })).toHaveAttribute('href', '/register');
    expect(navigation.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByText(/Loved by job seekers|Sarah Jenkins|Michael Chen/)).not.toBeInTheDocument();
  });

  it('opens and closes the accessible mobile navigation', () => {
    render(<MemoryRouter><LandingPage /></MemoryRouter>);
    const toggle = screen.getByRole('button', { name: 'Open navigation menu' });
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Features' }));
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});
