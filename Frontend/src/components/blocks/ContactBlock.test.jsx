import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ContactBlock from './ContactBlock.jsx';

describe('ContactBlock Say hello CTA', () => {
  it('uses the configured email and prefills the requested subject', () => {
    render(<ContactBlock data={{ email: '  taylor.lee@example.com  ' }} />);
    const cta = screen.getByRole('link', { name: 'Say hello to taylor.lee@example.com' });
    expect(cta).toHaveAttribute('href', "mailto:taylor.lee@example.com?subject=Let's%20connect");
    expect(screen.getByRole('link', { name: 'taylor.lee@example.com' })).toHaveAttribute('href', cta.getAttribute('href'));
  });

  it('hides the CTA and gives a safe hint when the email is missing', () => {
    render(<ContactBlock data={{ title: 'Contact' }} />);
    expect(screen.queryByRole('link', { name: /Say hello/ })).not.toBeInTheDocument();
    expect(screen.getByText('Add a valid contact email')).toBeInTheDocument();
  });

  it('hides the CTA for an invalid configured email', () => {
    render(<ContactBlock data={{ email: 'not-an-email' }} />);
    expect(screen.queryByRole('link', { name: /Say hello/ })).not.toBeInTheDocument();
    expect(screen.getByText('Add a valid contact email')).toBeInTheDocument();
  });
});
