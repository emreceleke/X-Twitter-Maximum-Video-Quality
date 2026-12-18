(() => {
  'use strict';
  const states = new Map();
  let corner = false;
  const title = chrome.i18n.getMessage('rotateVideo');
  const control = 'button,[role="button"]';
  const settings = /^(settings|ayarlar|einstellungen|paramètres|configuración|ajustes|impostazioni|configurações|definições|настройки|налаштування|ustawienia|instellingen|الإعدادات|تنظیمات|הגדרות|सेटिंग|সেটিংস|pengaturan|cài đặt|การตั้งค่า|設定|설정|设置)/i;

  function fit(video, angle) {
    const w = video.clientWidth, h = video.clientHeight;
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!w || !h || !vw || !vh) return;
    const ratio = angle % 180 ? Math.min(h/vw,w/vh) / Math.min(w/vw,h/vh) : 1;
    video.style.setProperty('object-fit','contain','important');
    video.style.setProperty('rotate',angle+'deg','important');
    video.style.setProperty('scale',String(ratio),'important');
  }

  function mount(video) {
    if (states.has(video)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-xmax-rotate','');
    button.title = title;
    button.setAttribute('aria-label',title);
    button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/></svg>';
    const base = 'display:inline-flex;align-items:center;justify-content:center;align-self:center;flex:none;width:30px;height:30px;padding:0;margin:0;border:0;border-radius:50%;background:transparent;color:white;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 1px 2px #0008)';
    let angle = 0, original;
    function reset() {
      if (!angle) return;
      angle = 0;
      for (const [key,value,priority] of original) video.style.setProperty(key,value,priority);
    }
    function refresh() {
      if (angle) fit(video,angle);
    }
    button.onpointerdown = event => event.stopPropagation();
    button.ondblclick = event => event.stopPropagation();
    button.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      if (angle === 270) return reset();
      if (!angle) original = ['rotate','scale','object-fit'].map(key =>
        [key, video.style.getPropertyValue(key), video.style.getPropertyPriority(key)]);
      angle += 90;
      refresh();
    };
    const resize = new ResizeObserver(refresh);
    resize.observe(video);
    video.addEventListener('resize',refresh);
    video.addEventListener('emptied',reset);
    let inline = false, player;
    function markPlayer(next) {
      if (player === next) return;
      player?.removeAttribute('data-xmax-player');
      player = next;
      player?.setAttribute('data-xmax-player','');
    }
    function place() {
      let host = video.parentElement;
      if (!host) return;

      for (let depth=0; host && depth<12; ++depth,host=host.parentElement) {
        if (host.matches('article,main,body,[role="article"]') || host.querySelectorAll('video').length>1) break;
        if (corner) {
          if (getComputedStyle(host).position === 'static') continue;
          // X can place a transparent input layer over the video.
          const wrapper = host.closest('[data-testid="videoPlayer"]');
          markPlayer(wrapper && wrapper.querySelectorAll('video').length === 1 ? wrapper : host);
          if (inline || button.parentElement !== host) {
            button.style.cssText = base+';position:absolute;top:8px;right:8px;z-index:5;background:#10151dbd';
            host.append(button);
            inline = false;
          }
          return;
        }
        const slider = host.querySelector('[role="slider"],input[type="range"]');
        const buttons = [...host.querySelectorAll(control)].filter(b => b!==button && !b.contains(video));
        const anchor = buttons.find(b=>settings.test(b.getAttribute('aria-label') || b.title)) ||
          (slider && buttons.find(b=>b.getAttribute('aria-haspopup')==='menu'));
        if (!anchor) continue;
        markPlayer(host);
        let slot = anchor;
        while (slot.parentElement && slot.parentElement!==host &&
               ![...slot.parentElement.querySelectorAll(control)].some(b=>b!==button && b!==anchor)) {
          slot = slot.parentElement;
        }
        if (slot.parentElement===host && slot.contains(slider)) slot=anchor;
        if (!inline || button.nextElementSibling!==slot) {
          button.style.cssText=base;
          slot.before(button);
          inline=true;
        }
        return;
      }
      if (button.isConnected) button.remove();
      markPlayer(null);
      inline = false;
    }
    states.set(video,{place,dispose(){
      markPlayer(null);
      resize.disconnect();
      video.removeEventListener('resize',refresh);
      video.removeEventListener('emptied',reset);
      button.remove();
      reset();
    }});
  }

  let frame;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(()=>{
      frame=0;
      for (const [video,state] of states) {
        if (video.isConnected) state.place();
        else { state.dispose(); states.delete(video); }
      }
    });
  }
  const relevant = 'video,button,[role="button"],[role="slider"]';
  const observer = new MutationObserver(records=>{
    for (const record of records) {
      for (const node of [...record.addedNodes,...record.removedNodes]) {
        if (node.nodeType!==1 || !(node.matches(relevant)||node.querySelector(relevant))) continue;
        if (node.isConnected) {
          if (node.matches('video')) mount(node);
          node.querySelectorAll('video').forEach(mount);
        }
        schedule();
      }
    }
  });
  function update(enabled) {
    if (!enabled) {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      for (const state of states.values()) state.dispose();
      states.clear();
      return;
    }
    observer.observe(document,{subtree:true,childList:true});
    document.querySelectorAll('video').forEach(mount);
    schedule();
  }
  let changed = false, positionChanged = false;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.rotatePosition) {
      positionChanged = true;
      corner = changes.rotatePosition.newValue === 'corner';
      if (states.size) schedule();
    }
    if (!changes.showRotateButton) return;
    changed = true;
    update(changes.showRotateButton.newValue !== false);
  });
  chrome.storage.local.get({showRotateButton:true,rotatePosition:'bar'}).then(({showRotateButton,rotatePosition}) => {
    if (!positionChanged) corner = rotatePosition === 'corner';
    if (!changed) update(showRotateButton);
  });
})();
