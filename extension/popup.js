const toggle = document.querySelector('input');
const message = document.querySelector('small');
const tr = chrome.i18n.getUILanguage().startsWith('tr');
if (!tr) {
  document.documentElement.lang = 'en';
  document.querySelector('label span').textContent = 'Show resolution';
  message.textContent = 'Maximum quality stays on.';
}
const failed = () => {
  message.textContent = tr ? 'Ayar kaydedilemedi.' : 'Could not save preference.';
};
chrome.storage.local.get({showResolution:true}).then(({showResolution}) => {
  toggle.checked = showResolution;
  toggle.disabled = false;
}).catch(failed);
toggle.onchange = async () => {
  toggle.disabled = true;
  try {
    await chrome.storage.local.set({showResolution:toggle.checked});
  } catch {
    toggle.checked = !toggle.checked;
    failed();
  } finally {
    toggle.disabled = false;
  }
};
