let change;
global.chrome={storage:{onChanged:{addListener(fn){change=fn}},local:{get(defaults){return Promise.resolve(defaults)}}}};
const assert = require("node:assert/strict");
global.HTMLVideoElement = class {};
global.innerHeight = 900;
global.getComputedStyle=()=>({position:"relative"});
const events={};
global.document={querySelectorAll:()=>[],addEventListener:(name,fn)=>events[name]=fn,createElement:()=>({style:{},setAttribute(){},remove(){this.removed=true}})};
require("../extension/indicator.js");
queueMicrotask(()=>{ for(const [w,h,p] of [[1920,1080,"1080p"],[1080,1920,"1080p"],[720,1280,"720p"],[1280,720,"720p"],[3840,2160,"2160p"]]){
 let label;
 const target=Object.assign(new HTMLVideoElement(),{videoWidth:w,videoHeight:h,getBoundingClientRect:()=>({width:400,height:300,top:50,bottom:350}),parentElement:{querySelector:()=>null,append(l){label=l}}});
 events.playing({target});
 assert.equal(label.textContent,p);
 assert.match(label.style.cssText,/top:10px;right:10px/);
 console.log(w,h,p);

 change({showResolution:{newValue:false}},'local');
 assert.equal(label.removed,true);
 label=null;
 events.playing({target});
 assert.equal(label,null);
 change({showResolution:{newValue:true}},'local');
 events.playing({target});
 assert.equal(label.textContent,p);
}
});


