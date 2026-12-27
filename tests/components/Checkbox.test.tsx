// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from '../../components/Checkbox';

afterEach(cleanup);

describe('Checkbox', () => {
  it('associates the label with the input and reflects checked state', () => {
    render(<Checkbox id="demo" label="Enable demo" checked readOnly />);
    const box = screen.getByLabelText('Enable demo');
    expect(box).toBeInstanceOf(HTMLInputElement);
    expect((box as HTMLInputElement).type).toBe('checkbox');
    expect((box as HTMLInputElement).checked).toBe(true);
    expect(box.id).toBe('demo');
  });

  it('forwards change events to the onChange prop', () => {
    const seen: boolean[] = [];
    const onChange = vi.fn((e: React.ChangeEvent<HTMLInputElement>) => seen.push(e.target.checked));
    render(<Checkbox id="demo" label="Enable demo" checked={false} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Enable demo'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([true]);
  });
});
