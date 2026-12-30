const URL_ATTRIBUTES = new Set([
  'href',
  'src',
  'xlink:href',
  'action',
  'formaction',
]);

const SAFE_IMAGE_DATA_URL = /^data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i;

const hasUnsafeUrl = (attributeName, value) => {
  const normalized = [...String(value)]
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code > 0x20 && (code < 0x7f || code > 0x9f);
    })
    .join('')
    .toLowerCase();

  if (/^(?:javascript|vbscript):/.test(normalized)) return true;
  if (!normalized.startsWith('data:')) return false;

  return !(
    attributeName === 'src' && SAFE_IMAGE_DATA_URL.test(normalized)
  );
};

export const sanitizeCommentHtml = (html) => {
  if (!html) return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(html), 'text/html');

  doc.querySelectorAll('script,style,iframe,object,embed').forEach((node) => node.remove());
  doc.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (
        name.startsWith('on') ||
        name === 'srcdoc' ||
        (URL_ATTRIBUTES.has(name) && hasUnsafeUrl(name, attr.value || ''))
      ) {
        node.removeAttribute(attr.name);
      }
    });
  });

  return doc.body.innerHTML;
};

export const formatCommentHtmlForDisplay = (value) => {
  if (value == null || value === '') return '—';
  const raw = String(value);
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return sanitizeCommentHtml(raw);
  }
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');
};
