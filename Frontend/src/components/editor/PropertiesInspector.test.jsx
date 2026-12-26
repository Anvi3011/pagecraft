import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PropertiesInspector from './PropertiesInspector.jsx';
import { defaultTheme } from './portfolioThemeState.js';
import { uploadPortfolioImage } from '../../services/api.js';

vi.mock('../../services/api.js', () => ({ uploadPortfolioImage: vi.fn() }));

function renderInspector(props = {}) {
  const callbacks = {
    onClose: vi.fn(),
    onTemplateChange: vi.fn(),
    onColorSchemeChange: vi.fn(),
    onColorChange: vi.fn(),
    onFontPairingChange: vi.fn(),
    onFontChange: vi.fn(),
    onResetTheme: vi.fn(),
  };
  const result = render(<PropertiesInspector open theme={defaultTheme} {...callbacks} {...props} />);
  return { ...result, ...callbacks };
}

describe('PropertiesInspector', () => {
  it('renders layout template, colour scheme, and typography controls with active state', () => {
    renderInspector();

    expect(screen.getByRole('button', { name: 'Classic Split' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Ocean Blue' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Modern Studio/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Heading font')).toHaveValue('Manrope');
    expect(screen.getByLabelText('Body font')).toHaveValue('Inter');
  });

  it('invokes callbacks for template, colour, font, and reset actions', () => {
    const {
      onTemplateChange,
      onColorSchemeChange,
      onColorChange,
      onFontPairingChange,
      onFontChange,
      onResetTheme,
    } = renderInspector();

    fireEvent.click(screen.getByRole('button', { name: 'Modern Bento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Warm Editorial' }));
    fireEvent.change(screen.getByLabelText('Background color'), { target: { value: '#121212' } });
    fireEvent.click(screen.getByRole('button', { name: /Technical Mono/i }));
    fireEvent.change(screen.getByLabelText('Heading font'), { target: { value: 'Fraunces' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset theme' }));

    expect(onTemplateChange).toHaveBeenCalledWith('bento');
    expect(onColorSchemeChange).toHaveBeenCalledWith('warm');
    expect(onColorChange).toHaveBeenCalledWith('background', '#121212');
    expect(onFontPairingChange).toHaveBeenCalledWith('technical');
    expect(onFontChange).toHaveBeenCalledWith('heading', 'Fraunces');
    expect(onResetTheme).toHaveBeenCalledTimes(1);
  });

  it('shows a remove button when a block is selected and forwards deletion', () => {
    const onDeleteBlock = vi.fn();
    renderInspector({
      selectedBlock: { id: 'header-2', type: 'header', data: {} },
      onDeleteBlock,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remove selected block' }));
    expect(onDeleteBlock).toHaveBeenCalledWith('header-2');
  });

  it('edits footer brand, copyright, navigation setting and profile links', () => {
    const onBlockChange = vi.fn();
    renderInspector({ selectedBlock: { id: 'footer-1', type: 'footer', data: { brand: 'Studio', copyright: 'All rights reserved.', showNavigation: true, socialLinks: [{ id: 'profile-1', label: 'Website', url: 'https://example.com' }] } }, onBlockChange });
    fireEvent.change(screen.getByLabelText('brand'), { target: { value: 'North Studio' } });
    fireEvent.change(screen.getByLabelText('Profile link 1 URL'), { target: { value: 'https://example.com/work' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show section navigation' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add profile link' }));
    expect(onBlockChange).toHaveBeenNthCalledWith(1, 'footer-1', expect.objectContaining({ brand: 'North Studio' }));
    expect(onBlockChange).toHaveBeenNthCalledWith(2, 'footer-1', expect.objectContaining({ socialLinks: [{ id: 'profile-1', label: 'Website', url: 'https://example.com/work' }] }));
    expect(onBlockChange).toHaveBeenNthCalledWith(3, 'footer-1', expect.objectContaining({ showNavigation: false }));
    expect(onBlockChange).toHaveBeenNthCalledWith(4, 'footer-1', expect.objectContaining({ socialLinks: expect.arrayContaining([expect.objectContaining({ id: 'profile-1' }), expect.objectContaining({ label: '', url: '' })]) }));
  });

  it('uploads a project image and applies its URL to the latest block data', async () => {
    const onBlockChange = vi.fn();
    vi.mocked(uploadPortfolioImage).mockResolvedValue({ url: 'https://res.cloudinary.com/demo/project.jpg' });
    renderInspector({
      selectedBlock: { id: 'projects-1', type: 'projects', data: { title: 'Projects', items: [{ id: 'project-1', name: 'Work', description: 'Details' }] } },
      onBlockChange,
    });
    const file = new File(['picture'], 'work.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Upload project image 1'), { target: { files: [file] } });
    await waitFor(() => expect(uploadPortfolioImage).toHaveBeenCalledWith(file));
    await waitFor(() => expect(onBlockChange).toHaveBeenCalledWith('projects-1', expect.any(Function)));
    const update = onBlockChange.mock.calls[0][1];
    expect(update({ items: [{ id: 'project-1', name: 'Edited while uploading' }] }).items[0]).toEqual({ id: 'project-1', name: 'Edited while uploading', imageUrl: 'https://res.cloudinary.com/demo/project.jpg' });
  });
});
