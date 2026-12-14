import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./EditorCanvas.jsx', () => ({
  default: ({ portfolio, selectedBlockId, onBlockSelect, onReorderBlocks }) => <>
    <output data-testid="editor-state">{JSON.stringify({ portfolio, selectedBlockId })}</output>
    <button type="button" onClick={() => onBlockSelect('sample-header')}>Select header block</button>
    <button type="button" onClick={() => onReorderBlocks('sample-header', 'sample-skills')}>Move header below skills</button>
    <button type="button" onClick={() => onReorderBlocks('missing-source', 'sample-skills')}>Attempt invalid move</button>
  </>,
}));

import EditorShell from './EditorShell.jsx';

describe('EditorShell section additions', () => {
  it('keeps consecutive additions, ordering, theme, and the newest selection', () => {
    render(<EditorShell />);
    const initialState = JSON.parse(screen.getByTestId('editor-state').textContent);

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /Short biography/i }));
      fireEvent.click(screen.getByRole('button', { name: /Capability list/i }));
    });

    const nextState = JSON.parse(screen.getByTestId('editor-state').textContent);
    const { blocks } = nextState.portfolio;
    const addedBlocks = blocks.slice(-2);

    expect(blocks.slice(0, initialState.portfolio.blocks.length)).toEqual(initialState.portfolio.blocks);
    expect(addedBlocks.map((block) => block.type)).toEqual(['about', 'skills']);
    expect(new Set(blocks.map((block) => block.id)).size).toBe(blocks.length);
    expect(nextState.selectedBlockId).toBe(addedBlocks[1].id);
    expect(nextState.portfolio.theme).toEqual(initialState.portfolio.theme);
  });

  it('reorders the editor-owned portfolio immutably while preserving selection and theme', () => {
    render(<EditorShell />);
    const initialState = JSON.parse(screen.getByTestId('editor-state').textContent);

    fireEvent.click(screen.getByRole('button', { name: 'Select header block' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move header below skills' }));

    const reorderedState = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(reorderedState.portfolio.blocks.map((block) => block.id).slice(0, 3)).toEqual(['sample-about', 'sample-skills', 'sample-header']);
    expect(reorderedState.selectedBlockId).toBe('sample-header');
    expect(reorderedState.portfolio.blocks.find((block) => block.id === 'sample-header')).toEqual(initialState.portfolio.blocks[0]);
    expect(reorderedState.portfolio.theme).toEqual(initialState.portfolio.theme);

    fireEvent.click(screen.getByRole('button', { name: 'Attempt invalid move' }));
    expect(JSON.parse(screen.getByTestId('editor-state').textContent)).toEqual(reorderedState);
  });

  it('updates fonts, colour schemes, and layout templates while preserving existing and added content', () => {
    render(<EditorShell />);

    fireEvent.click(screen.getByRole('button', { name: /Short biography/i }));
    const beforeThemeChange = JSON.parse(screen.getByTestId('editor-state').textContent);

    fireEvent.click(screen.getByRole('button', { name: 'Editorial Magazine' }));
    fireEvent.click(screen.getByRole('button', { name: 'Midnight Studio' }));
    fireEvent.click(screen.getByRole('button', { name: /Editorial Serif/i }));

    const afterPresets = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(afterPresets.portfolio.blocks).toEqual(beforeThemeChange.portfolio.blocks);
    expect(afterPresets.portfolio.theme.template).toBe('editorial');
    expect(afterPresets.portfolio.theme.colors.scheme).toBe('midnight');
    expect(afterPresets.portfolio.theme.colors.background).toBe('#0f1117');
    expect(afterPresets.portfolio.theme.fonts.heading).toBe('Playfair Display');
    expect(afterPresets.portfolio.theme.fonts.body).toBe('Source Sans 3');

    fireEvent.change(screen.getByLabelText('Accent color'), { target: { value: '#ff5500' } });
    fireEvent.change(screen.getByLabelText('Body font'), { target: { value: 'IBM Plex Mono' } });

    const afterCustom = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(afterCustom.portfolio.blocks).toEqual(beforeThemeChange.portfolio.blocks);
    expect(afterCustom.portfolio.theme.colors.scheme).toBe('custom');
    expect(afterCustom.portfolio.theme.colors.accent).toBe('#ff5500');
    expect(afterCustom.portfolio.theme.fonts.preset).toBe('custom');
    expect(afterCustom.portfolio.theme.fonts.body).toBe('IBM Plex Mono');

    fireEvent.click(screen.getByRole('button', { name: 'Reset theme' }));
    const afterReset = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(afterReset.portfolio.blocks).toEqual(beforeThemeChange.portfolio.blocks);
    expect(afterReset.portfolio.theme.template).toBe('classic');
    expect(afterReset.portfolio.theme.colors.scheme).toBe('ocean');
  });

  it('allows deleting a newly added duplicate block while preserving theme and remaining content', () => {
    render(<EditorShell />);

    fireEvent.click(screen.getByRole('button', { name: /Portrait introduction/i }));
    const withDuplicate = JSON.parse(screen.getByTestId('editor-state').textContent);
    const addedHeaderId = withDuplicate.portfolio.blocks.at(-1).id;
    expect(withDuplicate.selectedBlockId).toBe(addedHeaderId);

    fireEvent.click(screen.getByRole('button', { name: 'Remove selected block' }));
    const afterDelete = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(afterDelete.portfolio.blocks.some((block) => block.id === addedHeaderId)).toBe(false);
    expect(afterDelete.selectedBlockId).toBeNull();
  });

  it('adds matching sections when clicking sidebar Elements chips', () => {
    render(<EditorShell />);
    const initialCount = JSON.parse(screen.getByTestId('editor-state').textContent).portfolio.blocks.length;

    fireEvent.click(screen.getByRole('button', { name: 'Text' }));
    fireEvent.click(screen.getByRole('button', { name: 'Image' }));
    fireEvent.click(screen.getByRole('button', { name: 'Button' }));
    fireEvent.click(screen.getByRole('button', { name: 'Container' }));

    const nextState = JSON.parse(screen.getByTestId('editor-state').textContent);
    const added = nextState.portfolio.blocks.slice(initialCount);
    expect(added.map((block) => block.type)).toEqual(['about', 'projects', 'contact', 'skills']);
    expect(nextState.selectedBlockId).toBe(added.at(-1).id);
  });
});
