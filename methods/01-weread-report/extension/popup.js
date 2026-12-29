/* 办公摸鱼一百法 #01 · 设置面板 */
const DEFAULTS = {
  enabled: true,
  docWidth: 760,
  fontScale: 0.88,
  showChrome: true,
  autoBoss: false,
  brightness: 1,
  theme: 'light',
};

const $ = (id) => document.getElementById(id);
const el = {
  enabled: $('enabled'),
  docWidth: $('docWidth'),
  fontScale: $('fontScale'),
  showChrome: $('showChrome'),
  autoBoss: $('autoBoss'),
  brightness: $('brightness'),
  docWidthOut: $('docWidthOut'),
  fontScaleOut: $('fontScaleOut'),
  brightnessOut: $('brightnessOut'),
  themeButtons: Array.from(document.querySelectorAll('.seg-btn')),
};

function paint(cfg) {
  el.enabled.checked = !!cfg.enabled;
  el.docWidth.value = cfg.docWidth;
  el.fontScale.value = Math.round(cfg.fontScale * 100);
  el.showChrome.checked = !!cfg.showChrome;
  el.autoBoss.checked = !!cfg.autoBoss;
  el.brightness.value = Math.round((cfg.brightness || 1) * 100);
  el.docWidthOut.textContent = `${cfg.docWidth} px`;
  el.fontScaleOut.textContent = `${Math.round(cfg.fontScale * 100)}%`;
  el.brightnessOut.textContent = `${Math.round((cfg.brightness || 1) * 100)}%`;
  el.themeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === (cfg.theme === 'dark' ? 'dark' : 'light'));
  });
}

chrome.storage.local.get(DEFAULTS, paint);

el.enabled.addEventListener('change', () => {
  chrome.storage.local.set({ enabled: el.enabled.checked });
});

el.docWidth.addEventListener('input', () => {
  el.docWidthOut.textContent = `${el.docWidth.value} px`;
});
el.docWidth.addEventListener('change', () => {
  chrome.storage.local.set({ docWidth: Number(el.docWidth.value) });
});

el.fontScale.addEventListener('input', () => {
  el.fontScaleOut.textContent = `${el.fontScale.value}%`;
});
el.fontScale.addEventListener('change', () => {
  chrome.storage.local.set({ fontScale: Number(el.fontScale.value) / 100 });
});

el.brightness.addEventListener('input', () => {
  el.brightnessOut.textContent = `${el.brightness.value}%`;
});
el.brightness.addEventListener('change', () => {
  chrome.storage.local.set({ brightness: Number(el.brightness.value) / 100 });
});

el.themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    el.themeButtons.forEach((b) => b.classList.toggle('active', b === btn));
    chrome.storage.local.set({ theme: btn.dataset.theme });
  });
});

el.showChrome.addEventListener('change', () => {
  chrome.storage.local.set({ showChrome: el.showChrome.checked });
});

el.autoBoss.addEventListener('change', () => {
  chrome.storage.local.set({ autoBoss: el.autoBoss.checked });
});
