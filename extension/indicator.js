(() => {
  const labels = new Map();
  let enabled = false;
  let changed = false;
  function update(value) {
    enabled = value;
    for (const label of labels.values()) label.remove();
    labels.clear();
    if (enabled) document.querySelectorAll('video').forEach(target => show({target}));
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.showQuality) return;
    changed = true;
    update(changes.showQuality.newValue !== false);
  });
  // Read preferences saved before v1.4.1 until the user changes the toggle.
  chrome.storage.local.get({showQuality:null, showResolution:true}).then(({showQuality, showResolution}) => {
    if (!changed) update(showQuality ?? showResolution);
  });
  function show({target: video}) {
    if (!enabled || !(video instanceof HTMLVideoElement) || video.paused || !video.videoWidth) return;
    const box = video.getBoundingClientRect();
    if (box.width < 180 || box.height < 100 || box.bottom < 0 || box.top > innerHeight) return;
    const parent = video.parentElement;
    if (!parent || getComputedStyle(parent).position === 'static') return;
    labels.get(video)?.remove();
    const label = document.createElement('span');
    label.setAttribute('aria-hidden','true');
    label.style.cssText = 'position:absolute;top:10px;right:10px;z-index:3;pointer-events:none;background:#10151dde;color:white;font:600 12px system-ui;padding:4px 8px;border-radius:6px';
    if (parent.querySelector(':scope > button[data-xmax-rotate]')) label.style.right = '46px';
    label.textContent = Math.min(video.videoWidth, video.videoHeight) + 'p';
    parent.append(label);
    labels.set(video,label);
    setTimeout(() => {
      label.remove();
      if (labels.get(video) === label) labels.delete(video);
    },2200);
  }
  for (const event of ['playing','resize']) document.addEventListener(event,show,true);
})();
