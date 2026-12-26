import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCurrentUser } from '../services/api';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../services/api', () => ({ getCurrentUser: vi.fn(), loginUser: vi.fn(), registerUser: vi.fn() }));

function SessionProbe() {
  const auth = useAuth();
  return <div><output>{auth.loading ? 'loading' : auth.isAuthenticated ? `signed in ${auth.user?.name}` : 'signed out'}</output><button onClick={() => auth.logout()}>Log out</button></div>;
}

describe('AuthContext session lifecycle', () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });

  it('restores the current user from a valid stored token', async () => {
    localStorage.setItem('token', 'test-token');
    vi.mocked(getCurrentUser).mockResolvedValue({ user: { id: 'u1', name: 'Taylor', role: 'user' } });
    render(<AuthProvider><SessionProbe /></AuthProvider>);
    expect(await screen.findByText('signed in Taylor')).toBeInTheDocument();
    expect(getCurrentUser).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('token')).toBe('test-token');
  });

  it('clears an invalid stored token and responds to an expired-session event', async () => {
    localStorage.setItem('token', 'expired-token');
    vi.mocked(getCurrentUser).mockRejectedValue(new Error('expired'));
    render(<AuthProvider><SessionProbe /></AuthProvider>);
    expect(await screen.findByText('signed out')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('clears in-memory identity after the API reports an expired session', async () => {
    localStorage.setItem('token', 'test-token');
    vi.mocked(getCurrentUser).mockResolvedValue({ user: { id: 'u1', name: 'Taylor', role: 'user' } });
    render(<AuthProvider><SessionProbe /></AuthProvider>);
    expect(await screen.findByText('signed in Taylor')).toBeInTheDocument();
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('pagecraft:auth-expired'));
    await waitFor(() => expect(screen.getByText('signed out')).toBeInTheDocument());
  });

  it('logout removes the token and user state', async () => {
    localStorage.setItem('token', 'test-token');
    vi.mocked(getCurrentUser).mockResolvedValue({ user: { id: 'u1', name: 'Taylor', role: 'user' } });
    render(<AuthProvider><SessionProbe /></AuthProvider>);
    await screen.findByText('signed in Taylor');
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(screen.getByText('signed out')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
