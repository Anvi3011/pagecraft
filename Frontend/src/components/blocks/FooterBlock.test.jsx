import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FooterBlock from './FooterBlock.jsx';

describe('FooterBlock', () => {
  it('renders separately editable brand, copyright, existing-section navigation and safe profile links', () => {
    render(<FooterBlock data={{
      templateId: 'footer-dark',
      brand: 'North Studio',
      copyright: 'All rights reserved.',
      navigation: { projects: 'section-projects', about: 'section-about', contact: null },
      socialLinks: [
        { id: 'valid', label: 'Portfolio profile', url: 'https://example.com/profile' },
        { id: 'unsafe', label: 'Unsafe profile', url: 'javascript:alert(1)' },
      ],
    }} />);

    expect(screen.getByRole('contentinfo', { name: 'Portfolio footer' })).toHaveClass('footer-template-footer-dark');
    expect(screen.getByText('North Studio')).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '#section-projects');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '#section-about');
    expect(screen.queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Portfolio profile/ })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByText('Unsafe profile')).not.toBeInTheDocument();
  });

  it('omits optional empty footer content safely', () => {
    render(<FooterBlock data={{ showNavigation: false, socialLinks: [{ label: 'No URL', url: '' }] }} />);
    expect(screen.getByRole('contentinfo', { name: 'Portfolio footer' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.queryByText('No URL')).not.toBeInTheDocument();
  });
});
