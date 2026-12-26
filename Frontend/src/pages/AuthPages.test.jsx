import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';

const auth = vi.hoisted(() => ({ login: vi.fn(), register: vi.fn() }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => auth }));

function RouteLocation() { const location = useLocation(); return <output data-testid="location">{location.pathname}</output>; }
function mount(page) { return render(<MemoryRouter><RouteLocation />{page}</MemoryRouter>); }

describe('authentication pages', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('logs in and navigates to the dashboard, with an accessible password toggle', async () => {
    auth.login.mockResolvedValue({ name: 'Taylor' });
    mount(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'taylor@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(auth.login).toHaveBeenCalledWith({ email: 'taylor@example.com', password: 'correct-pass' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/dashboard'));
  });

  it('shows a clear invalid-credentials message', async () => {
    auth.login.mockRejectedValue(Object.assign(new Error('Invalid email or password.'), { status: 401 }));
    mount(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'taylor@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  });

  it('validates matching registration passwords before calling the API', async () => {
    mount(<RegisterPage />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Taylor' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'taylor@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-pass' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'different-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.');
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('registers with the existing auth contract and opens the dashboard', async () => {
    auth.register.mockResolvedValue({ name: 'Taylor' });
    mount(<RegisterPage />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: ' Taylor ' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'taylor@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-pass' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'correct-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(auth.register).toHaveBeenCalledWith({ name: 'Taylor', email: 'taylor@example.com', password: 'correct-pass' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/dashboard'));
  });
});
