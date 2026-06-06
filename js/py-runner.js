/**
 * PyEvren — Pyodide Python Çalıştırıcı
 */

let pyodide = null;
let loading = false;
let loadPromise = null;
let progressCallback = null;

export function onPythonLoadProgress(callback) {
  progressCallback = callback;
}

function reportProgress(percent, message) {
  if (progressCallback) progressCallback(percent, message);
}

export async function initPython() {
  if (pyodide) return pyodide;
  if (loadPromise) return loadPromise;

  loading = true;
  reportProgress(5, 'Python scripti indiriliyor...');

  loadPromise = (async () => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    document.head.appendChild(script);

    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(new Error('Pyodide scripti yüklenemedi. İnternet bağlantını kontrol et.'));
    });

    reportProgress(40, 'Python motoru başlatılıyor...');

    pyodide = await loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
    });

    reportProgress(100, 'Python hazır!');
    loading = false;
    return pyodide;
  })();

  return loadPromise;
}

export function isPythonReady() {
  return pyodide !== null;
}

export function isPythonLoading() {
  return loading;
}

export async function runPython(code) {
  const py = await initPython();

  let stdout = '';
  let stderr = '';

  py.setStdout({
    batched: (text) => { stdout += text; }
  });

  py.setStderr({
    batched: (text) => { stderr += text; }
  });

  try {
    await py.runPythonAsync(code);
    return {
      success: true,
      output: stdout.replace(/\n$/, ''),
      error: stderr.trim() || null
    };
  } catch (err) {
    const msg = err.message || String(err);
    return {
      success: false,
      output: stdout.replace(/\n$/, ''),
      error: formatPythonError(msg)
    };
  }
}

function formatPythonError(msg) {
  let cleaned = msg
    .replace(/\/lib\/python3\.12\/site-packages\/_pyodide\/_base\.py[^\n]*\n/g, '')
    .replace(/Traceback \(most recent call last\):\n/g, '')
    .trim();

  const hints = [
    [/SyntaxError.*invalid syntax/i, 'Sözdizimi hatası — parantez, tırnak veya : eksik olabilir.'],
    [/IndentationError/i, 'Girinti hatası — if/for altındaki satırlar 4 boşluk girintili olmalı.'],
    [/NameError.*'(\w+)'/i, 'Tanımsız değişken veya yazım hatası — ismi kontrol et.'],
    [/TypeError.*str.*int/i, 'Metin ve sayıyı doğrudan toplayamazsın — str() veya int() kullan.'],
    [/KeyError/i, 'Sözlükte olmayan bir anahtar kullandın.'],
    [/IndexError/i, 'Liste indeksi geçersiz — 0\'dan başladığını unutma.']
  ];

  for (const [pattern, hint] of hints) {
    if (pattern.test(cleaned)) {
      return `${cleaned}\n\n💡 ${hint}`;
    }
  }

  return cleaned;
}

export async function validateChallenge(code, validator) {
  const result = await runPython(code);

  if (!result.success) {
    return {
      passed: false,
      output: result.output,
      error: result.error,
      message: 'Kodunda bir hata var. Hatayı düzeltip tekrar dene.'
    };
  }

  try {
    const passed = validator(result.output, code);
    return {
      passed,
      output: result.output,
      error: null,
      message: passed
        ? null
        : 'Çıktı beklenenle eşleşmiyor. Görevi tekrar oku ve kodunu gözden geçir.'
    };
  } catch {
    return {
      passed: false,
      output: result.output,
      error: null,
      message: 'Doğrulama sırasında bir sorun oluştu.'
    };
  }
}
