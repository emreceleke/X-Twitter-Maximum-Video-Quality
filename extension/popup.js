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
  chrome.storage.local.get({[key]:true}).then(values => {
    toggle.checked = values[key];
    toggle.disabled = false;
  }).catch(() => { message.textContent = t('saveError'); });
  toggle.onchange = async () => {
    toggle.disabled = true;
    try {
      await chrome.storage.local.set({[key]:toggle.checked});
      message.textContent = hint;
    } catch {
      toggle.checked = !toggle.checked;
      message.textContent = t('saveError');
    } finally {
      toggle.disabled = false;
    }
  };
}
bind('showResolution', t('qualityHint'));
bind('showRotateButton', t('rotateVideo'));
