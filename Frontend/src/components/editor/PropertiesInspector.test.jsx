import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PropertiesInspector from './PropertiesInspector.jsx';
import { defaultTheme } from './portfolioThemeState.js';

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
});
