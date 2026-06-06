/**
 * PyEvren — Görev doğrulama yardımcıları
 */

export function normalizeOutput(output) {
  return (output || '').trim().replace(/\r\n/g, '\n');
}

export function outputEquals(output, expected) {
  return normalizeOutput(output).toLowerCase() === expected.toLowerCase();
}

export function outputContains(output, ...needles) {
  const n = normalizeOutput(output).toLowerCase();
  return needles.every(k => n.includes(String(k).toLowerCase()));
}

export function outputLines(output, expectedLines) {
  const lines = normalizeOutput(output)
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  return lines.join(',') === expectedLines.join(',');
}

export function codeHas(code, pattern) {
  if (pattern instanceof RegExp) return pattern.test(code);
  return code.includes(pattern);
}

export function codeHasAll(code, patterns) {
  return patterns.every(p => codeHas(code, p));
}
