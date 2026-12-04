import {directory,normalizePath} from './runtime-project';

type Files = Record<string, string>;
function localPath(page: string, value: string | null) {
  const path = value?.trim().split(/[?#]/, 1)[0];
  if (!path || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(path)) return '';
  try { return normalizePath(path.startsWith('/') ? path : directory(page) + path); }
  catch { return ''; }
}

function templateFor(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template;
}

export function previewPage(entry: string, files: Files): string | undefined {
  if (entry.endsWith('.html')) return entry;
  const pages = Object.keys(files).filter(name => name.endsWith('.html'));
  const sibling = directory(entry) + 'index.html';
  const preferred = pages.includes(sibling) ? sibling : pages.find(name => directory(name) === directory(entry)) ?? (pages.includes('index.html') ? 'index.html' : pages[0]);
  if (entry.endsWith('.css')) return preferred ?? '';
  if (!/\.m?js$/.test(entry)) return;
  for (const name of new Set([preferred, ...pages].filter(Boolean))) {
    if (Array.from(templateFor(files[name]).content.querySelectorAll('script[src]'))
      .some(script => localPath(name, script.getAttribute('src')) === entry)) return name;
  }
  if (/\b(?:document|window)\s*(?:\.|\[)/.test(files[entry])) return preferred ?? '';
}

export function webPreview(entry: string, files: Files, page: string) {
  const cssOnly = entry.endsWith('.css');
  const fallback = cssOnly ? '<main><h1>CSS 미리보기</h1><p>본문 텍스트</p><button>버튼</button></main>' : '';
  const template = templateFor(page ? files[page] : fallback);
  for (const el of template.content.querySelectorAll('base,meta[http-equiv],iframe,object,embed')) el.remove();

  const linked = new Set<string>();
  function stylesheet(name: string) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'data:text/css;charset=utf-8,' + encodeURIComponent(files[name]);
    return link;
  }
  for (const link of template.content.querySelectorAll('link[rel~="stylesheet"]')) {
    const name = localPath(page, link.getAttribute('href'));
    if (name.endsWith('.css') && Object.hasOwn(files, name)) {
      linked.add(name);
      link.replaceWith(stylesheet(name));
    } else link.remove();
  }
  if (cssOnly && !linked.has(entry)) template.content.appendChild(stylesheet(entry));

  const nonce = crypto.randomUUID().replaceAll('-', '');
  const scripts: HTMLScriptElement[] = [];
  const loaded = new Set<string>();
  function addScript(code: string, module: boolean) {
    const script = document.createElement('script');
    script.setAttribute('nonce', nonce);
    if (module) script.type = 'module';
    script.src = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(code);
    scripts.push(script);
  }
  for (const script of template.content.querySelectorAll('script')) {
    if (script.type && !['module','text/javascript','application/javascript'].includes(script.type)) continue;
    script.remove();
    if (cssOnly) continue;
    const path = localPath(page, script.getAttribute('src'));
    if (!script.hasAttribute('src')) addScript(script.textContent ?? '', script.type === 'module');
    else if (Object.hasOwn(files, path) && /\.m?js$/.test(path)) {
      addScript(files[path], script.type === 'module' || path.endsWith('.mjs'));
      loaded.add(path);
    }
  }
  if (/\.m?js$/.test(entry) && !loaded.has(entry)) addScript(files[entry], entry.endsWith('.mjs'));
  for (const script of scripts) template.content.appendChild(script);
  const policy = "default-src 'none'; script-src 'nonce-" + nonce + "'; style-src 'unsafe-inline' data:; img-src data:; form-action 'none'; base-uri 'none'";
  return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '">' + template.innerHTML;
}
