const toggle = document.querySelector('input');
const message = document.querySelector('small');
const t = key => chrome.i18n.getMessage(key);
const locale = t('locale');
document.documentElement.lang = locale;
document.documentElement.dir = ['ar','he','fa'].includes(locale) ? 'rtl' : 'ltr';
document.querySelector('label span').textContent = t('showResolution');
message.textContent = t('qualityHint');
const failed = () => {
  message.textContent = t('saveError');
};
chrome.storage.local.get({showResolution:true}).then(({showResolution}) => {
  toggle.checked = showResolution;
  toggle.disabled = false;
}).catch(failed);
toggle.onchange = async () => {
  toggle.disabled = true;
  try {
    await chrome.storage.local.set({showResolution:toggle.checked});
    message.textContent = t('qualityHint');
  } catch {
    toggle.checked = !toggle.checked;
    failed();
  } finally {
    toggle.disabled = false;
  }
};
