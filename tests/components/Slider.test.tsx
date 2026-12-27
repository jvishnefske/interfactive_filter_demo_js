// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Slider } from '../../components/Slider';

afterEach(cleanup);

describe('Slider', () => {
  it('renders a range input with the given bounds and shows the value to three decimals', () => {
    render(<Slider id="alpha" label="Alpha" min={0.01} max={1} step={0.01} value={0.25} onChange={() => undefined} />);
    const input = screen.getByLabelText(/Alpha/) as HTMLInputElement;
    expect(input.type).toBe('range');
    expect(input.min).toBe('0.01');
    expect(input.max).toBe('1');
    expect(input.step).toBe('0.01');
    expect(input.value).toBe('0.25');
    expect(screen.getByText('0.250')).toBeTruthy();
  });

  it('passes extra props such as disabled and onChange through to the input', () => {
    const onChange = vi.fn();
    render(<Slider id="q" label="Q" min={0} max={10} step={1} value={3} onChange={onChange} disabled />);
    const input = screen.getByLabelText(/Q/) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    fireEvent.change(input, { target: { value: '7' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
