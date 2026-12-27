// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { VisualizationArea } from '../../components/VisualizationArea';
import type { FilterStates } from '../../types';

afterEach(cleanup);

const allOn: FilterStates = { isLowPassActive: true, isKalmanActive: true, isUKFActive: true, showErrorGraph: false };
const noPositions = { lowPass: null, kalman: null, ukf: null };

const area = (container: HTMLElement) => {
  const el = container.firstElementChild as HTMLDivElement;
  el.getBoundingClientRect = () => ({ left: 10, top: 20, right: 410, bottom: 320, width: 400, height: 300, x: 10, y: 20, toJSON: () => ({}) });
  return el;
};

describe('VisualizationArea', () => {
  it('shows the hint and no points before the pointer has moved', () => {
    render(<VisualizationArea mousePosition={null} filteredPositions={noPositions} filterStates={allOn} onMouseMove={vi.fn()} />);
    expect(screen.getByText('Move your mouse over this area')).toBeTruthy();
    expect(screen.queryByText('Raw')).toBeNull();
  });

  it('reports mouse and touch positions relative to the area', () => {
    const onMouseMove = vi.fn();
    const { container } = render(
      <VisualizationArea mousePosition={null} filteredPositions={noPositions} filterStates={allOn} onMouseMove={onMouseMove} />,
    );
    const el = area(container);
    fireEvent.mouseMove(el, { clientX: 110, clientY: 70 });
    fireEvent.touchStart(el, { touches: [{ clientX: 15, clientY: 25 }] });
    fireEvent.touchMove(el, { touches: [{ clientX: 50, clientY: 60 }] });
    fireEvent.touchMove(el, { touches: [] });
    expect(onMouseMove.mock.calls).toEqual([[{ x: 100, y: 50 }], [{ x: 5, y: 5 }], [{ x: 40, y: 40 }]]);
  });

  it('draws a labelled point at each position of an active filter', () => {
    render(
      <VisualizationArea
        mousePosition={{ x: 1, y: 2 }}
        filteredPositions={{ lowPass: { x: 3, y: 4 }, kalman: { x: 5, y: 6 }, ukf: { x: 7, y: 8 } }}
        filterStates={{ ...allOn, isKalmanActive: false }}
        onMouseMove={vi.fn()}
      />,
    );
    expect(screen.queryByText('Move your mouse over this area')).toBeNull();
    const point = (label: string) => screen.getByText(label).parentElement as HTMLElement;
    expect(point('Raw').style.left).toBe('1px');
    expect(point('Raw').style.top).toBe('2px');
    expect(point('Low-Pass').style.left).toBe('3px');
    expect(point('UKF').style.top).toBe('8px');
    expect(screen.queryByText('Kalman')).toBeNull();
  });
});
