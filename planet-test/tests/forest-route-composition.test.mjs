import test from 'node:test';
import assert from 'node:assert/strict';
import {composeForestRouteGround,forestRouteAir,routeArtExtent,routeShadeBend,routeClearingBend} from '../forest-route-composition.js';
const input={center:-.02,lat:-.02,wear:1,medium:.63,patch:.71,wet:.71,grit:.57,cross:.62};
const src=[161,121,77];
test('foreground paint changes atmosphere along the route without bleeding into Narache or deep forest',()=>{
 for(const lon of [-.2,.2,.425,.956,1.4]){
  assert.equal(forestRouteAir(lon,0),0);
  assert.deepEqual(composeForestRouteGround(src,{...input,lon}),src);
 }
 assert.equal(forestRouteAir(.62,24.1),0);
 assert.equal(routeArtExtent(.62,24),0);
 assert.ok(routeShadeBend(.62)>.98&&routeShadeBend(.86)===0);
 assert.ok(routeClearingBend(.85)>.98&&routeClearingBend(.62)===0);
 const dirt=composeForestRouteGround(src,{...input,lat:input.center+1.60/261,lon:.62});
 const clearing=composeForestRouteGround(src,{...input,lon:.83});
 assert.ok(dirt[0]<src[0]&&clearing[1]>src[1]);
 assert.ok(forestRouteAir(.62,0)>0&&forestRouteAir(.83,0)>forestRouteAir(.62,0));
});
test('route profiles are finite, continuous and do not change alpha or geometry',()=>{
 let previous=0;
 for(let i=0;i<=1000;i++){
  const lon=.37+i*.00064,n=forestRouteAir(lon,0);
  assert.ok(n>=0&&n<=1&&Math.abs(n-previous)<.016);
  const col=composeForestRouteGround(src,{...input,lon});
  assert.ok(col.length===3&&col.every(v=>Number.isFinite(v)&&v>=0&&v<=255));
  previous=n;
 }
});
