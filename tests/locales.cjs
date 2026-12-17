const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = __dirname + '/../extension/';
const manifest = require(root+'manifest.json');
const popup = fs.readFileSync(root+'popup.js','utf8');
assert.equal(manifest.default_locale,'en');
assert.equal(manifest.description,'__MSG_description__');
const locales = fs.readdirSync(root+'_locales');
async function check(locale) {
  const file = require(root+'_locales/'+locale+'/messages.json');
  for(const key of ['description','rotateVideo','showResolution','qualityHint','saveError','locale']) assert.ok(file[key].message.trim());
  assert.ok(file.description.message.length<=132);
  assert.equal(file.locale.message,locale.replace('_','-'));
  if(locale==='tr') assert.equal(file.qualityHint.message,'Seçilen kalite ekranda gözükür.');
  const nodes = {input:{},small:{},'label span':{}};
  const document = {documentElement:{},querySelector:key=>nodes[key]};
  let saved;
  const local = {get:async defaults=>defaults,set:async value=>{saved=value.showResolution}};
  const chrome = {storage:{local},i18n:{getMessage:key=>file[key].message}};
  await vm.runInNewContext(popup,{chrome,document});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(nodes.small.textContent,file.qualityHint.message);
  assert.equal(nodes['label span'].textContent,file.showResolution.message);
  assert.equal(document.documentElement.dir,['ar','he','fa'].includes(locale)?'rtl':'ltr');
  assert.equal(nodes.input.checked,true);
  nodes.input.checked=false;
  await nodes.input.onchange();
  assert.equal(saved,false);
  local.set=async()=>{throw Error()};
  nodes.input.checked=true;
  await nodes.input.onchange();
  assert.equal(nodes.input.checked,false);
  assert.equal(nodes.small.textContent,file.saveError.message);
}
Promise.all(locales.map(check)).then(()=>console.log(locales.length,'locale tests passed'));

