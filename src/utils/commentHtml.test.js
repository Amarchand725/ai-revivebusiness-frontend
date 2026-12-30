import { formatCommentHtmlForDisplay, sanitizeCommentHtml } from './commentHtml';

const parsedBody = (html) =>
  new DOMParser().parseFromString(html, 'text/html').body;

describe('comment HTML sanitization', () => {
  it('removes active elements, event handlers, and srcdoc content', () => {
    const body = parsedBody(
      sanitizeCommentHtml(
        '<p onclick="alert(1)">Safe</p><script>alert(1)</script>' +
          '<iframe srcdoc="<script>alert(1)</script>"></iframe>' +
          '<img src="https://example.com/a.png" onerror="alert(1)">',
      ),
    );

    expect(body.querySelector('script,iframe')).toBeNull();
    expect(body.querySelector('p').hasAttribute('onclick')).toBe(false);
    expect(body.querySelector('img').hasAttribute('onerror')).toBe(false);
    expect(body.querySelector('p').textContent).toBe('Safe');
  });

  it.each([
    ['href', 'javascript:alert(1)'],
    ['href', ' JaVaScRiPt:\nalert(1)'],
    ['src', 'vbscript:msgbox(1)'],
    ['xlink:href', 'javascript:alert(1)'],
    ['action', 'data:text/html,<script>alert(1)</script>'],
    ['formaction', 'data:text/html;base64,PHNjcmlwdD4='],
  ])('removes dangerous %s URLs', (attribute, value) => {
    const body = parsedBody(
      sanitizeCommentHtml(`<a ${attribute}="${value}">link</a>`),
    );

    expect(body.querySelector('a').hasAttribute(attribute)).toBe(false);
  });

  it('preserves ordinary links, formatting, and safe raster data images', () => {
    const input =
      '<p><strong>Hello</strong> <a href="https://example.com">site</a></p>' +
      '<img src="data:image/png;base64,iVBORw0KGgo=">';

    expect(sanitizeCommentHtml(input)).toBe(input);
  });

  it('escapes plain text before converting line breaks', () => {
    expect(formatCommentHtmlForDisplay('<not markup\n& text')).toBe(
      '&lt;not markup<br />&amp; text',
    );
  });
});
