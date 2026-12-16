const assert = require('node:assert/strict');
class XHR {
  get response(){return this.body}
  get responseText(){return this.body}
}
global.XMLHttpRequest = XHR;
require('../extension/quality.js');
const prefix='#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",URI="audio.m3u8"\n';
const stream=(size,rate)=>'#EXT-X-STREAM-INF:RESOLUTION='+size+',BANDWIDTH='+rate+',AUDIO="audio"\n'+rate+'.m3u8\n';
const low=stream('640x360',300);
const hd=stream('1280x720',900);
const full=stream('1920x1080',2000);
const vertical=stream('1080x1920',3000);
const url='https://video.twimg.com/ext_tw_video/123/test.m3u8?tag=1';
async function check(body,expected,address=url) {
  const x=Object.assign(new XHR(),{body,readyState:4,responseURL:address});
  assert.equal(x.responseText,expected);
  assert.equal(x.response,expected);
  x.body=new TextEncoder().encode(body).buffer;
  assert.equal(new TextDecoder().decode(x.response),expected);
  for(const mode of ['text','arrayBuffer']){
    const r=new Response(body);
    Object.defineProperty(r,'url',{value:address});
    const result=await r[mode]();
    assert.equal(mode==='text'?result:new TextDecoder().decode(result),expected);
  }
}
(async()=>{
  await check(prefix+hd+full+low,prefix+full);
  await check(prefix+low+hd,prefix+hd);
  await check(prefix+vertical+hd,prefix+vertical);
  await check(prefix+full+vertical,prefix+vertical);
  await check((prefix+hd+low).replaceAll('\n','\r\n'),prefix+hd);
  await check(prefix+low,prefix+low);
  const bad=prefix+low+'#EXT-X-STREAM-INF:BANDWIDTH=1000\nfoo\n';
  await check(bad,bad);
  await check(prefix+low+hd,prefix+low+hd,'https://other.example/test.m3u8');
  await check(prefix+low+hd,prefix+low+hd,url.replace('.m3u8','.mp4'));
  const segment='#EXTM3U\n#EXTINF:1\npart.ts\n';
  await check(segment,segment);
  console.log('10 scenarios passed, 5 checks per scenario');
})();

