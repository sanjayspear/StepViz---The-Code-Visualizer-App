// The code areas' light / dark choice (owner, 2026-12-02), applied before the first paint so the code
// never flashes in the wrong colors. Only this layout choice is read; nothing else is stored.
try {
  if (window.localStorage.getItem('stepviz.codeTheme') === 'light') document.documentElement.setAttribute('data-code-theme', 'light');
} catch (e) {
  // Storage blocked: the default dark code areas.
}
