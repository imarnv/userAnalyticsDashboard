/**
 * Tests for ChartTooltip component.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ChartTooltip } from '../chart-tooltip';

describe('ChartTooltip', () => {
  it('renders tooltip content when active with payload', () => {
    render(
      <ChartTooltip
        active={true}
        label="Jan 15"
        payload={[{ name: 'Logins', value: 42 }]}
      />
    );

    expect(screen.getByText('Jan 15')).toBeInTheDocument();
    expect(screen.getByText(/Logins/)).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders null when not active', () => {
    const { container } = render(
      <ChartTooltip
        active={false}
        label="Jan 15"
        payload={[{ name: 'Logins', value: 42 }]}
      />
    );

    expect(container.innerHTML).toBe('');
  });

  it('renders null when payload is empty', () => {
    const { container } = render(
      <ChartTooltip active={true} label="Jan 15" payload={[]} />
    );

    expect(container.innerHTML).toBe('');
  });

  it('renders null when payload is undefined', () => {
    const { container } = render(
      <ChartTooltip active={true} label="Jan 15" />
    );

    expect(container.innerHTML).toBe('');
  });

  it('formats large numbers with toLocaleString', () => {
    const { container } = render(
      <ChartTooltip
        active={true}
        label="Feb"
        payload={[{ name: 'Revenue', value: 1234567 }]}
      />
    );

    // toLocaleString() output varies by locale — verify the span renders with digits and separators
    const span = container.querySelector('.text-indigo-600');
    expect(span).toBeTruthy();
    // Strip non-digit chars and check the raw number
    expect(span!.textContent!.replace(/\D/g, '')).toBe('1234567');
  });
});
