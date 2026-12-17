const assert = require('node:assert/strict');
let change, frame, watching=false, button=null;
global.chrome={i18n:{getMessage:()=> 'Rotate video clockwise'},storage:{
  onChanged:{addListener(fn){change=fn}},
  local:{get:async()=>({showRotateButton:false})}
}};
global.MutationObserver=class {observe(){watching=true} disconnect(){watching=false}};
global.ResizeObserver=class {observe(){} disconnect(){}};
global.requestAnimationFrame=fn=>{frame=fn;return 1};
global.cancelAnimationFrame=()=>{frame=null};
global.getComputedStyle=()=>({position:'relative'});
const host={matches:()=>false,querySelectorAll:key=>key==='video'?[video]:[],querySelector:()=>null,append:b=>button=b};
const style={getPropertyValue:k=>style[k]||'',getPropertyPriority:()=>'',setProperty:(k,v)=>style[k]=v};
const video={style,isConnected:true,parentElement:host,clientWidth:640,clientHeight:360,videoWidth:1280,videoHeight:720,addEventListener(){},removeEventListener(){}};
global.document={querySelectorAll:()=>[video],createElement:()=>({style:{},setAttribute(){},remove(){button=null}})};
require('../extension/rotate.js');
const toggle=value=>change({showRotateButton:{newValue:value}},'local');
setImmediate(()=>{
  assert.equal(watching,false);
  toggle(true);
  frame();
  assert.ok(button);
  button.onclick({preventDefault(){},stopPropagation(){}});
  assert.equal(style.rotate,'90deg');
  change({showResolution:{newValue:false}},'local');
  assert.ok(button);
  toggle(false);
  assert.equal(button,null);
  assert.equal(style.rotate,'');
  assert.equal(watching,false);
  toggle(true);
  frame();
  assert.ok(button);
  console.log('Rotation toggle, reset and re-enable passed');
});
