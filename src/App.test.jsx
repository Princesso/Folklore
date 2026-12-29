import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import App from './App';

it('renders without crashing', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const div = document.createElement('div');
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const root = createRoot(div);
  await act(async () => root.render(<App />));
  expect(div.textContent).toContain('Loading');
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});
