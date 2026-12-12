// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useArrowKeys } from './useArrowKeys';

function Probe({ prev, next }: { prev: () => void; next: () => void }) {
  useArrowKeys(prev, next);
  return <input aria-label="champ" />;
}

describe('useArrowKeys', () => {
  it('navigates with arrows but leaves form fields alone', () => {
    const prev = vi.fn();
    const next = vi.fn();
    const { getByLabelText } = render(<Probe prev={prev} next={next} />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(next).toHaveBeenCalledTimes(1);
    expect(prev).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(getByLabelText('champ'), { key: 'ArrowRight' });
    expect(next).toHaveBeenCalledTimes(1);
  });
});
