import { useCallback, useEffect, useRef, useState } from 'react';

/** Copy text with the async Clipboard API, falling back to execCommand. */
export function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    document.body.removeChild(ta);
  }
  if (!ok) throw new Error('Copy failed');
}

/** Returns [copiedKey, copy(text, key)]; copiedKey resets after `ms`. */
export function useClipboard(ms = 1800) {
  const [copied, setCopied] = useState(null);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    (text, key = 'default') => {
      const p = copyText(text);
      p.then(
        () => {
          setCopied(key);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(null), ms);
        },
        () => setCopied(null),
      );
      return p;
    },
    [ms],
  );

  return [copied, copy];
}
