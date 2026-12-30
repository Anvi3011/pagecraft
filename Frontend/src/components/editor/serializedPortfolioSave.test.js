import { describe, expect, it, vi } from 'vitest';
import { createSerializedPortfolioSave } from './serializedPortfolioSave';

describe('serialized portfolio saving', () => {
  it('serializes requests and saves only the latest pending state with theme and block order intact', async () => {
    let finish;
    const save = vi.fn(() => new Promise((resolve) => { finish = resolve; }));
    const queue = createSerializedPortfolioSave(save);
    const first = { title: 'x', blocks: [{ id: 'a' }], theme: { colors: { accent: 'red' } } };
    const latest = { title: 'x', blocks: [{ id: 'b' }, { id: 'a' }], theme: { template: 'modern' } };
    const firstSave = queue.enqueue(first, 'id');
    const obsoleteSave = queue.enqueue({ blocks: [{ id: 'old' }] }, 'id');
    const latestSave = queue.enqueue(latest, 'id');
    expect(save).toHaveBeenCalledTimes(1);
    finish();
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(save.mock.calls[1]).toEqual([latest, 'id']);
    finish();
    await Promise.all([firstSave, obsoleteSave, latestSave]);
    queue.dispose();
    await expect(queue.enqueue(latest, 'id')).rejects.toThrow('closed');
  });
  it('keeps accepting newer snapshots after a failure', async () => {
    const state = vi.fn();
    const save = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({});
    const queue = createSerializedPortfolioSave(save, state);
    await expect(queue.enqueue({ blocks: [] }, 'id')).rejects.toThrow('offline');
    expect(state.mock.calls.some(([stateName]) => stateName === 'error')).toBe(true);
    await queue.enqueue({ blocks: [{ id: 'new' }], theme: { template: 'x' } }, 'id');
    expect(state.mock.calls.some(([stateName]) => stateName === 'saved')).toBe(true);
    expect(save).toHaveBeenCalledTimes(2);
    queue.dispose();
  });
});
