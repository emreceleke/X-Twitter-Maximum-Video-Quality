const t = key => chrome.i18n.getMessage(key);
const locale = t('locale');
document.documentElement.lang = locale;
document.documentElement.dir = ['ar','he','fa'].includes(locale) ? 'rtl' : 'ltr';

function bind(key, hint) {
  const row = document.getElementById(key);
  const toggle = row.querySelector('input');
  const message = row.querySelector('small');
  row.querySelector('span').textContent = t(key);
  message.textContent = hint;
  const defaults = key === "showQuality" ? {showQuality:null, showResolution:true} : {[key]:true};
  chrome.storage.local.get(defaults).then(values => {
    toggle.checked = values[key] ?? values.showResolution;
    toggle.disabled = false;
  }).catch(() => { message.textContent = t('saveError'); });
  toggle.onchange = async () => {
    toggle.disabled = true;
    try {
      await chrome.storage.local.set({[key]:toggle.checked});
      if (key === "showQuality") chrome.storage.local.remove("showResolution").catch(() => {});
      message.textContent = hint;
    } catch {
      toggle.checked = !toggle.checked;
      message.textContent = t('saveError');
    } finally {
      toggle.disabled = false;
    }
  };
}
bind('showQuality', t('qualityHint'));
bind('showRotateButton', t('rotateVideo'));

function bindPosition() {
  const group = document.getElementById('position');
  const message = document.getElementById('showRotateButton').querySelector('small');
  document.getElementById('inBar').textContent = t('inBar');
  document.getElementById('inCorner').textContent = t('inCorner');
  let current;
  chrome.storage.local.get({rotatePosition:'bar'}).then(({rotatePosition}) => {
    current = rotatePosition === 'corner' ? 1 : 0;
    group.elements[current].checked = true;
    group.disabled = false;
  }).catch(() => { message.textContent = t('saveError'); });
  group.onchange = async ({target}) => {
    group.disabled = true;
    try {
      await chrome.storage.local.set({rotatePosition:target.value});
      current = target.value === 'corner' ? 1 : 0;
      message.textContent = t('rotateVideo');
    } catch {
      group.elements[current].checked = true;
      message.textContent = t('saveError');
    } finally {
      group.disabled = false;
    }
  };
}
bindPosition();
