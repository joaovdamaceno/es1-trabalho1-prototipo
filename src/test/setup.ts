import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach } from 'vitest';

import { server } from './msw/server';

server.listen({ onUnhandledRequest: 'error' });

// JSDOM exposes its own AbortSignal implementation, while Node's native fetch
// only accepts signals from Node's realm. The application client captures fetch
// during module evaluation, so keep MSW active and remove only that incompatible
// test-environment signal before forwarding the request.
const interceptedFetch = globalThis.fetch;
globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  if (!init?.signal) {
    return interceptedFetch(input, init);
  }

  const compatibleInit = { ...init };
  delete compatibleInit.signal;
  return interceptedFetch(input, compatibleInit);
}) as typeof globalThis.fetch;

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  globalThis.fetch = interceptedFetch;
  server.close();
});
