import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PostStats } from '../components/post/PostActionsBar';

const render = (props) =>
  renderToStaticMarkup(
    <PostStats
      stats={{ reactions: 3, comments: 0, shares: 0 }}
      reactionCounts={{ like: 1, love: 1, haha: 1, wow: 0, sad: 0, angry: 0 }}
      reactors={[
        { id: 'a', name: 'Ada', initials: 'A' },
        { id: 'b', name: 'Ben', initials: 'B' },
        { id: 'c', name: 'Cara', initials: 'C' },
      ]}
      {...props}
    />,
  );

describe('PostStats', () => {
  it('renders the top reaction types, count, and reactor avatars', () => {
    const html = render();
    expect(html).toContain('3 reacts');
    expect(html).toContain('0 shares');
    expect(html).toContain('👍');
    expect(html).toContain('❤️');
    expect(html).toContain('😆');
    expect(html).toContain('Ada');
    expect(html).toContain('-space-x-1');
    expect(html).not.toContain('-space-x-1.5');
  });

  it('keeps a single reaction aligned without an extra overlap offset', () => {
    const html = render({
      stats: { reactions: 1, comments: 0, shares: 0 },
      reactionCounts: { like: 1 },
      reactors: [{ id: 'a', name: 'Ada', initials: 'A' }],
    });
    expect(html).toContain('1 react');
    expect(html).toContain('👍');
    expect(html).not.toContain('-ml-1');
  });

  it('keeps the share count on the right of the stats row', () => {
    const html = render({
      stats: { reactions: 3, comments: 1, shares: 2 },
    });
    expect(html).toContain('1 comment');
    expect(html).toContain('2 shares');
  });
});
