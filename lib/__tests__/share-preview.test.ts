import { markdownToPlainText, sharePreviewDescription } from '../share-preview';

describe('markdownToPlainText', () => {
  it('strips bold, italic, links and line breaks', () => {
    expect(
      markdownToPlainText('**Two Dozen Sweet Treats!**  Help us *celebrate*.\n\nSee [the menu](https://x.com).')
    ).toBe('Two Dozen Sweet Treats! Help us celebrate. See the menu.');
  });
});

describe('sharePreviewDescription', () => {
  it('falls back when there is no description', () => {
    expect(sharePreviewDescription(null)).toBe('Sign up for a volunteer spot.');
    expect(sharePreviewDescription('  ')).toBe('Sign up for a volunteer spot.');
  });

  it('keeps short text as-is', () => {
    expect(sharePreviewDescription('Bring snacks.')).toBe('Bring snacks.');
  });

  it('cuts long text at a word boundary with an ellipsis', () => {
    const text =
      'We need parent volunteers to help run our spring meet! Please sign up for a shift. Arrive 10 minutes before your slot starts. Questions? Email falconsvolunteer@gmail.com';
    const out = sharePreviewDescription(text);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toContain('falconsvolunteer@');
  });
});
