// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from '@testing-library/react';

afterEach(() => {
  document.body.innerHTML = '';
  vi.resetModules();
});

describe('index entry point', () => {
  it('mounts the app into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await act(async () => {
      await import('../index');
    });
    expect(document.getElementById('root')!.textContent).toContain('Interactive Signal Filtering Demo');
  });

  it('refuses to start without a #root element', async () => {
    await expect(import('../index')).rejects.toThrow('Could not find root element to mount to');
  });
});
