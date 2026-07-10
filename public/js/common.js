// Register the service worker so the app is installable.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* ignore */ });
  });
}

// Disable right-click / long-press context menu (covers "press and hold" on touch devices).
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Disable dragging links and images out of the page.
document.addEventListener('dragstart', (e) => {
  const tag = e.target.tagName;
  if (tag === 'A' || tag === 'IMG') e.preventDefault();
});

// Belt-and-suspenders: also block drop anywhere on the page (e.g. a file/image dragged in from outside).
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());
