// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LetterAvatar, PlayerBar } from './PlayerBar';

describe('PlayerBar', () => {
  it('shows the clock as a timer', () => {
    render(
      <PlayerBar
        avatar={<LetterAvatar letter="M" />}
        name="Moi"
        subtitle="Blancs"
        clockMs={582_000}
        active
      />,
    );
    expect(screen.getByRole('timer', { name: 'Temps restant Moi : 9:42' })).toHaveTextContent(
      '9:42',
    );
  });

  it('says when there is no clock', () => {
    render(
      <PlayerBar avatar={null} name="Bot Fou" rating={1400} subtitle="Noirs" clockMs={null} />,
    );
    expect(screen.getByText('Sans chrono')).toBeInTheDocument();
    expect(screen.getByText('(1 400)', { exact: false })).toBeInTheDocument();
  });
});
