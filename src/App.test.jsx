import React from 'react';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import App from './App';
import { users } from './js/mockdata/users';
import IndexedCard from './js/components/card';
import Footer from './js/components/footer';
import ErrorBoundary from './js/components/error';

function mockUsers(data = users) {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data),
  })));
}

beforeEach(() => {
  mockUsers();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('App', () => {
  it('shows a loading message while fetching friends', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Loading' })).toBeTruthy();
  });

  it('renders friends with robot avatars', async () => {
    const errors = vi.spyOn(console, 'error');
    render(<App />);
    expect(await screen.findByText('Adanne Oluoma')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Friends Zone' })).toBeTruthy();
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(users.length);
    expect(images[0].getAttribute('src')).toBe('https://robohash.org/1');
    expect(images[0].getAttribute('alt')).toBe('Robot avatar for Adanne Oluoma');
    expect(screen.getByText(users[0].email)).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith(
      'https://jsonplaceholder.typicode.com/users',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(errors).not.toHaveBeenCalled();
  });

  it('filters friends by name without regard to case', async () => {
    render(<App />);
    await screen.findByText('Adanne Oluoma');
    const input = screen.getByRole('searchbox', { name: "Friend's Name" });
    fireEvent.change(input, { target: { value: 'CHIMAMANDA' } });
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByText('Chimamanda Egbuna')).toBeTruthy();
    fireEvent.change(input, { target: { value: '' } });
    expect(screen.getAllByRole('img')).toHaveLength(users.length);
  });

  it('shows a message when no friend matches the search', async () => {
    render(<App />);
    await screen.findByText('Adanne Oluoma');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'nobody' } });
    expect(screen.getByText('No friends found')).toBeTruthy();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });

  it('handles an empty list from the API', async () => {
    mockUsers([]);
    render(<App />);
    expect(await screen.findByText('No friends found')).toBeTruthy();
  });

  it.each([
    ['a network error', () => Promise.reject(new Error('Network error'))],
    ['an HTTP error', () => Promise.resolve({ ok: false, status: 500 })],
    ['an unexpected response', () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) })],
  ])('shows an error for %s', async (_, response) => {
    vi.stubGlobal('fetch', vi.fn(response));
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toContain('Unable to load friends');
  });

  it('aborts the request when unmounted', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const { unmount } = render(<App />);
    const { signal } = fetch.mock.calls[0][1];
    unmount();
    expect(signal.aborted).toBe(true);
  });
});

describe('components', () => {
  it('exports the card from the card module', () => {
    render(<IndexedCard {...users[0]} />);
    expect(screen.getByText(users[0].name)).toBeTruthy();
  });

  it('renders the footer', () => {
    render(<Footer />);
    expect(screen.getByText('Copyright made by Oluebube')).toBeTruthy();
  });

  it('shows a fallback when a child throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Broken() {
      throw new Error('Broken child');
    }
    render(<ErrorBoundary><Broken /></ErrorBoundary>);
    await waitFor(() => {
      expect(screen.getByText('Ooops an error occurred')).toBeTruthy();
    });
  });
});
