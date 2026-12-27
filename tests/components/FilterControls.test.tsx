// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FilterControls } from '../../components/FilterControls';
import type { FilterStates } from '../../types';

afterEach(cleanup);

const states: FilterStates = {
  isLowPassActive: true,
  isKalmanActive: true,
  isUKFActive: false,
  showErrorGraph: false,
};

const renderControls = () => {
  const onSettingsChange = vi.fn();
  render(
    <FilterControls
      lowPassSettings={{ alpha: 0.1 }}
      kalmanSettings={{ q: 0.1, r: 4 }}
      ukfSettings={{ q: 0.05, r: 4 }}
      filterStates={states}
      onSettingsChange={onSettingsChange}
    />,
  );
  return onSettingsChange;
};

describe('FilterControls', () => {
  it('disables the sliders of an inactive filter only', () => {
    renderControls();
    expect((document.getElementById('alpha') as HTMLInputElement).disabled).toBe(false);
    expect((document.getElementById('q') as HTMLInputElement).disabled).toBe(false);
    expect((document.getElementById('ukf_q') as HTMLInputElement).disabled).toBe(true);
    expect((document.getElementById('ukf_r') as HTMLInputElement).disabled).toBe(true);
  });

  it('reports each enable checkbox as a states change that keeps the other flags', () => {
    const onSettingsChange = renderControls();
    fireEvent.click(screen.getByLabelText('Enable Low-Pass Filter'));
    fireEvent.click(screen.getByLabelText('Enable Kalman Filter'));
    fireEvent.click(screen.getByLabelText('Enable UKF'));
    expect(onSettingsChange.mock.calls).toEqual([
      [{ states: { ...states, isLowPassActive: false } }],
      [{ states: { ...states, isKalmanActive: false } }],
      [{ states: { ...states, isUKFActive: true } }],
    ]);
  });

  it('reports slider moves as parsed numbers merged into the current settings', () => {
    const onSettingsChange = renderControls();
    fireEvent.change(document.getElementById('alpha')!, { target: { value: '0.5' } });
    fireEvent.change(document.getElementById('q')!, { target: { value: '0.25' } });
    fireEvent.change(document.getElementById('r')!, { target: { value: '12.5' } });
    fireEvent.change(document.getElementById('ukf_q')!, { target: { value: '0.75' } });
    fireEvent.change(document.getElementById('ukf_r')!, { target: { value: '9' } });
    expect(onSettingsChange.mock.calls).toEqual([
      [{ lowPass: { alpha: 0.5 } }],
      [{ kalman: { q: 0.25, r: 4 } }],
      [{ kalman: { q: 0.1, r: 12.5 } }],
      [{ ukf: { q: 0.75, r: 4 } }],
      [{ ukf: { q: 0.05, r: 9 } }],
    ]);
  });
});
