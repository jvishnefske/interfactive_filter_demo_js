// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

// Drive requestAnimationFrame by hand so each frame of the filter loop is deterministic.
let frames: FrameRequestCallback[] = [];
const runFrame = () => {
  const pending = frames;
  frames = [];
  act(() => {
    for (const cb of pending) cb(performance.now());
  });
};

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  globalThis.innerWidth = 1024;
});

const visualization = () => screen.getByText('Move your mouse over this area').parentElement as HTMLDivElement;

describe('App', () => {
  it('opens the menu on wide screens and toggles it from the header button', () => {
    globalThis.innerWidth = 1024;
    render(<App />);
    const toggle = screen.getByLabelText('Toggle menu');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
  });

  it('starts with the menu closed on small screens and closes it from the backdrop', () => {
    globalThis.innerWidth = 500;
    const { container } = render(<App />);
    const toggle = screen.getByLabelText('Toggle menu');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    const backdrop = container.querySelector('div[aria-hidden="true"]') as HTMLElement;
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('runs every active filter on the pointer position and lets the controls switch them off', () => {
    render(<App />);
    fireEvent.mouseMove(visualization(), { clientX: 100, clientY: 50 });
    runFrame();
    for (const label of ['Raw', 'Low-Pass', 'Kalman', 'UKF']) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    const raw = screen.getByText('Raw').parentElement as HTMLElement;
    expect(raw.style.left).toBe('100px');
    expect(raw.style.top).toBe('50px');

    fireEvent.click(screen.getByLabelText('Enable Low-Pass Filter'));
    fireEvent.click(screen.getByLabelText('Enable Kalman Filter'));
    fireEvent.click(screen.getByLabelText('Enable UKF'));
    runFrame();
    expect(screen.queryByText('Low-Pass')).toBeNull();
    expect(screen.queryByText('Kalman')).toBeNull();
    expect(screen.queryByText('UKF')).toBeNull();
    expect(screen.getByText('Raw')).toBeTruthy();
  });

  it('applies slider changes to the settings shown and keeps filtering', () => {
    render(<App />);
    fireEvent.change(document.getElementById('alpha')!, { target: { value: '0.5' } });
    fireEvent.change(document.getElementById('q')!, { target: { value: '0.2' } });
    fireEvent.change(document.getElementById('r')!, { target: { value: '8' } });
    fireEvent.change(document.getElementById('ukf_q')!, { target: { value: '0.3' } });
    fireEvent.change(document.getElementById('ukf_r')!, { target: { value: '6' } });
    expect(screen.getByText('0.500')).toBeTruthy();
    expect(screen.getByText('0.200')).toBeTruthy();
    expect(screen.getByText('8.000')).toBeTruthy();
    expect(screen.getByText('0.300')).toBeTruthy();
    expect(screen.getByText('6.000')).toBeTruthy();

    fireEvent.mouseMove(visualization(), { clientX: 40, clientY: 30 });
    runFrame();
    fireEvent.mouseMove(screen.getByText('Raw').closest('.cursor-crosshair') as HTMLElement, { clientX: 60, clientY: 30 });
    runFrame();
    const lowPass = screen.getByText('Low-Pass').parentElement as HTMLElement;
    // Low-pass with alpha 0.5 moves halfway from the first sample (40) to the second (60).
    expect(lowPass.style.left).toBe('50px');
  });
});
