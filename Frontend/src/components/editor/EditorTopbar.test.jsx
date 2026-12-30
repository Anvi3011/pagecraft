import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EditorTopbar from './EditorTopbar.jsx';

describe('EditorTopbar actions', () => {
  it('exposes one control per panel and reflects active panel state', () => {
    const onToggleInsert = vi.fn();
    const onOpenLibrary = vi.fn();
    const onToggleInspector = vi.fn();
    render(<EditorTopbar
      onToggleInsert={onToggleInsert}
      onOpenLibrary={onOpenLibrary}
      onToggleInspector={onToggleInspector}
      showInsert
      showLibrary={false}
      showInspector
    />);

    expect(screen.getByRole('button', { name: 'Insert panel' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Insert panel' })).toHaveClass('is-active');
    expect(screen.getByRole('button', { name: 'Add section' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Design and theme settings' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('button', { name: 'Pages panel' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Design properties' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Insert panel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add section' }));
    fireEvent.click(screen.getByRole('button', { name: 'Design and theme settings' }));
    expect(onToggleInsert).toHaveBeenCalledTimes(1);
    expect(onOpenLibrary).toHaveBeenCalledTimes(1);
    expect(onToggleInspector).toHaveBeenCalledTimes(1);
  });

  it('keeps preview, save, and publish as separate accessible actions', () => {
    const onPreview = vi.fn();
    const onSave = vi.fn();
    const onPublish = vi.fn();
    render(<EditorTopbar onPreview={onPreview} onSave={onSave} onPublish={onPublish} saveState="unsaved" />);
    fireEvent.click(screen.getByRole('button', { name: 'Preview portfolio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save portfolio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Publish portfolio' }));
    expect(onPreview).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onPublish).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Preview portfolio' })).toHaveAttribute('title', 'Preview portfolio');
    expect(screen.getByRole('button', { name: 'Save portfolio' })).toHaveAttribute('title', 'Save portfolio');
    expect(screen.getByRole('button', { name: 'Publish portfolio' })).toHaveAttribute('title', 'Publish portfolio');
  });
});
