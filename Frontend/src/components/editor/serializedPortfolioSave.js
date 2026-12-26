export function createSerializedPortfolioSave(save, onState = () => {}) {
  let active = false;
  let latest = null;
  let disposed = false;
  let generation = 0;
  async function drain() {
    if (active || !latest) return;
    active = true;
    while (latest) {
      const job = latest;
      latest = null;
      if (!disposed) onState('saving', job);
      try {
        await save(job.portfolio, job.id);
        if (latest) {
          latest.waiters.unshift(...job.waiters);
          continue;
        }
        if (!disposed && job.generation === generation) onState('saved', job);
        job.waiters.forEach(({ resolve }) => resolve());
      } catch (error) {
        if (latest) {
          latest.waiters.unshift(...job.waiters);
          continue;
        }
        if (!disposed && job.generation === generation) onState('error', job);
        job.waiters.forEach(({ reject }) => reject(error));
      }
    }
    active = false;
  }
  return {
    markDirty() { generation += 1; },
    enqueue(portfolio, id) {
      if (disposed) return Promise.reject(new Error('Portfolio save queue is closed.'));
      generation += 1;
      // Capture an immutable snapshot. Editor state remains the source of truth,
      // while this queue keeps only the newest pending version.
      const snapshot = structuredClone(portfolio);
      const promise = new Promise((resolve, reject) => {
        if (latest) {
          latest.portfolio = snapshot;
          latest.id = id;
          latest.generation = generation;
          latest.waiters.push({ resolve, reject });
        } else latest = { portfolio: snapshot, id, generation, waiters: [{ resolve, reject }] };
      });
      void drain();
      return promise;
    },
    // Do not discard a pending write on navigation. Let the active and latest
    // queued requests finish, but stop emitting React state updates.
    dispose() { disposed = true; },
  };
}
