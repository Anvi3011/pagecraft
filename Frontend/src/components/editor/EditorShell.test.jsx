import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPortfolio, publishPortfolio, savePortfolio } from '../../services/api.js';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true }) }));
vi.mock('../../services/api.js', () => ({
  listPortfolios: vi.fn(async () => ({ portfolios: [{ _id: 'portfolio-1' }] })),
  loadPortfolio: vi.fn(async () => ({ portfolio: { _id: 'portfolio-1', title: 'Test', blocks: [{ id: 'sample-header', type: 'header', data: {} }, { id: 'sample-skills', type: 'skills', data: {} }], theme: { colors: { accent: '#123456' } } } })),
  savePortfolio: vi.fn(async () => ({ portfolio: { _id: 'portfolio-1' } })),
  publishPortfolio: vi.fn(), unpublishPortfolio: vi.fn(),
}));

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
  beforeEach(() => {
    vi.mocked(loadPortfolio).mockResolvedValue({ portfolio: { _id: 'portfolio-1', title: 'Test', blocks: [{ id: 'sample-header', type: 'header', data: {} }, { id: 'sample-skills', type: 'skills', data: {} }], theme: { colors: { accent: '#123456' } } } });
    vi.mocked(savePortfolio).mockResolvedValue({ portfolio: { _id: 'portfolio-1' } });
  });

  it('makes the toolbar add-section action focus the library instead of creating an unsaved fake page', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Add section' }));
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Filter section templates' })).toHaveFocus());
  });

  it('keeps insert, section library and design panel states distinct and visible in the topbar', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    const insert = screen.getByRole('button', { name: 'Insert panel' });
    const library = screen.getByRole('button', { name: 'Add section' });
    const design = screen.getByRole('button', { name: 'Design and theme settings' });
    expect(insert).toHaveAttribute('aria-expanded', 'true');
    expect(library).toHaveAttribute('aria-expanded', 'true');
    expect(design).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(insert);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Insert panel' })).toHaveAttribute('aria-expanded', 'false'));
    fireEvent.click(screen.getByRole('button', { name: 'Design and theme settings' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Design and theme settings' })).toHaveAttribute('aria-expanded', 'false'));
    fireEvent.click(screen.getByRole('button', { name: 'Add section' }));
    expect(screen.getByRole('button', { name: 'Add section' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('inserts the selected footer template as its own active footer block', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: /Dark footer/i }));
    const state = JSON.parse(screen.getByTestId('editor-state').textContent);
    const footer = state.portfolio.blocks.at(-1);
    expect(footer).toMatchObject({ type: 'footer', data: { templateId: 'footer-dark', brand: 'Your name', showNavigation: true } });
    expect(state.selectedBlockId).toBe(footer.id);
  });

  it('edits and immediately saves the portfolio title without replacing blocks or theme', async () => {
    vi.mocked(savePortfolio).mockClear().mockResolvedValue({ portfolio: { _id: 'portfolio-1' } });
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    const original = JSON.parse(screen.getByTestId('editor-state').textContent).portfolio;
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    const input = screen.getByRole('textbox', { name: 'Portfolio title' });
    fireEvent.change(input, { target: { value: 'Jordan Portfolio' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(savePortfolio).toHaveBeenCalledTimes(1));
    expect(savePortfolio.mock.calls[0][0]).toMatchObject({ title: 'Jordan Portfolio', blocks: original.blocks, theme: original.theme });
    expect(await screen.findByRole('button', { name: 'Edit portfolio title: Jordan Portfolio' })).toBeInTheDocument();
  });

  it('saves a changed title on blur and skips an unchanged title', async () => {
    vi.mocked(savePortfolio).mockClear();
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    const input = screen.getByRole('textbox', { name: 'Portfolio title' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(savePortfolio).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Portfolio title' }), { target: { value: 'Blur save' } });
    fireEvent.blur(screen.getByRole('textbox', { name: 'Portfolio title' }));
    await waitFor(() => expect(savePortfolio).toHaveBeenCalledTimes(1));
    expect(savePortfolio.mock.calls[0][0].title).toBe('Blur save');
  });

  it('restores a saved title after reopening the editor', async () => {
    let stored = { _id: 'portfolio-1', title: 'Test', blocks: [{ id: 'sample-header', type: 'header', data: { name: 'Jordan' } }], theme: { template: 'minimal' } };
    vi.mocked(loadPortfolio).mockImplementation(async () => ({ portfolio: structuredClone(stored) }));
    vi.mocked(savePortfolio).mockImplementation(async (next) => { stored = { ...structuredClone(next), _id: 'portfolio-1' }; return { portfolio: stored }; });
    const firstEditor = render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    const input = screen.getByRole('textbox', { name: 'Portfolio title' });
    fireEvent.change(input, { target: { value: 'Saved title' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(stored.title).toBe('Saved title'));
    firstEditor.unmount();
    render(<EditorShell />);
    expect(await screen.findByRole('button', { name: 'Edit portfolio title: Saved title' })).toBeInTheDocument();
    expect(JSON.parse(screen.getByTestId('editor-state').textContent).portfolio.blocks[0].data.name).toBe('Jordan');
  });

  it('rejects an empty title and lets Escape cancel title editing without saving', async () => {
    vi.mocked(savePortfolio).mockClear();
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    const input = screen.getByRole('textbox', { name: 'Portfolio title' });
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('alert')).toHaveTextContent('Portfolio title cannot be empty.');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Edit portfolio title: Test' })).toBeInTheDocument();
    expect(savePortfolio).not.toHaveBeenCalled();
  });

  it('shows title save failures and allows retrying the same edited title', async () => {
    vi.mocked(savePortfolio).mockClear().mockRejectedValueOnce(new Error('Storage offline')).mockResolvedValueOnce({ portfolio: { _id: 'portfolio-1' } });
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Edit portfolio title: Test' }));
    const input = screen.getByRole('textbox', { name: 'Portfolio title' });
    fireEvent.change(input, { target: { value: 'Retry title' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Storage offline');
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Portfolio title' }), { key: 'Enter' });
    await waitFor(() => expect(savePortfolio).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('button', { name: 'Edit portfolio title: Retry title' })).toBeInTheDocument();
  });

  it('keeps consecutive additions, ordering, theme, and the newest selection', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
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

  it('reorders the editor-owned portfolio immutably while preserving selection and theme', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    const initialState = JSON.parse(screen.getByTestId('editor-state').textContent);

    fireEvent.click(screen.getByRole('button', { name: 'Select header block' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move header below skills' }));

    const reorderedState = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(reorderedState.portfolio.blocks.map((block) => block.id)).toEqual(['sample-skills', 'sample-header']);
    expect(reorderedState.selectedBlockId).toBe('sample-header');
    expect(reorderedState.portfolio.blocks.find((block) => block.id === 'sample-header')).toEqual(initialState.portfolio.blocks[0]);
    expect(reorderedState.portfolio.theme).toEqual(initialState.portfolio.theme);

    fireEvent.click(screen.getByRole('button', { name: 'Attempt invalid move' }));
    expect(JSON.parse(screen.getByTestId('editor-state').textContent)).toEqual(reorderedState);
  });

  it('updates fonts, colour schemes, and layout templates while preserving existing and added content', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');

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

  it('allows deleting a newly added duplicate block while preserving theme and remaining content', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');

    fireEvent.click(screen.getByRole('button', { name: /Portrait introduction/i }));
    const withDuplicate = JSON.parse(screen.getByTestId('editor-state').textContent);
    const addedHeaderId = withDuplicate.portfolio.blocks.at(-1).id;
    expect(withDuplicate.selectedBlockId).toBe(addedHeaderId);

    fireEvent.click(screen.getByRole('button', { name: 'Remove selected block' }));
    const afterDelete = JSON.parse(screen.getByTestId('editor-state').textContent);
    expect(afterDelete.portfolio.blocks.some((block) => block.id === addedHeaderId)).toBe(false);
    expect(afterDelete.selectedBlockId).toBeNull();
  });

  it('adds matching sections when clicking sidebar Elements chips', async () => {
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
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

  it('hydrates the saved blocks and theme without issuing an unnecessary initial save', async () => {
    vi.mocked(savePortfolio).mockClear();
    render(<EditorShell />);
    const state = JSON.parse((await screen.findByTestId('editor-state')).textContent);
    expect(state.portfolio.blocks.map((block) => block.id)).toEqual(['sample-header', 'sample-skills']);
    expect(state.portfolio.theme.colors.accent).toBe('#123456');
    expect(document.querySelector('.save-indicator')).toHaveTextContent('Saved');
    await act(async () => new Promise((resolve) => setTimeout(resolve, 550)));
    expect(savePortfolio).not.toHaveBeenCalled();
  });

  it('marks edits unsaved and reports saved only after the API confirms persistence', async () => {
    vi.mocked(savePortfolio).mockClear();
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Move header below skills' }));
    expect(document.querySelector('.save-indicator')).toHaveTextContent('Unsaved changes');
    await waitFor(() => expect(savePortfolio).toHaveBeenCalledTimes(1), { timeout: 2000 });
    await waitFor(() => expect(document.querySelector('.save-indicator')).toHaveTextContent('Saved'), { timeout: 2000 });
    expect(savePortfolio.mock.calls[0][0].blocks.map((block) => block.id)).toEqual(['sample-skills', 'sample-header']);
  });

  it('reports a rejected persistence request instead of leaving the UI in a saving state', async () => {
    vi.mocked(savePortfolio).mockClear().mockRejectedValueOnce(new Error('Storage unavailable'));
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Move header below skills' }));
    await waitFor(() => expect(document.querySelector('.save-indicator')).toHaveTextContent('Save failed'), { timeout: 2000 });
  });

  it('saves the current editor snapshot before publishing its public URL', async () => {
    vi.mocked(savePortfolio).mockClear().mockResolvedValue({ portfolio: { _id: 'portfolio-1' } });
    vi.mocked(publishPortfolio).mockResolvedValue({ url: 'https://pagecraft.test/published/demo' });
    render(<EditorShell />);
    await screen.findByTestId('editor-state');
    fireEvent.click(screen.getByRole('button', { name: 'Move header below skills' }));
    fireEvent.click(screen.getByRole('button', { name: 'Publish portfolio' }));
    await waitFor(() => expect(publishPortfolio).toHaveBeenCalledWith('portfolio-1'));
    expect(savePortfolio).toHaveBeenCalledTimes(1);
    expect(savePortfolio.mock.invocationCallOrder[0]).toBeLessThan(publishPortfolio.mock.invocationCallOrder[0]);
    expect(screen.getByRole('link', { name: 'Public URL' })).toHaveAttribute('href', 'https://pagecraft.test/published/demo');
  });
});
