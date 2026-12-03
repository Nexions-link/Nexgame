import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('public globe fills the iframe; its root never inherits the fishing HUD box',()=>{
 const preview=html.match(/<style id="portal-preview-only">([\s\S]*?)<\/style>/)?.[1];
 const fishing=html.match(/<style id="ngw-fishing-hud">([\s\S]*?)<\/style>/)?.[1];
 assert.ok(preview&&fishing);
 assert.match(preview,/html\.portal-preview\s*,\s*html\.portal-preview body\s*\{[^}]*width:100%;height:100%;overflow:hidden/);
 assert.doesNotMatch(fishing,/portal-preview/);
 assert.doesNotMatch(preview,/#fishingHud/);
 const rootRules=[...html.matchAll(/(?:^|\n)([^{}\n]*\bhtml\.portal-preview[^{}\n]*)\{([^{}]*)\}/g)];
 for(const [,selectors,rules] of rootRules){
  if(selectors.split(',').some(s=>s.trim()==='html.portal-preview')){
   assert.doesNotMatch(rules,/\b(?:transform|left|bottom|border|padding|box-shadow)\s*:/);
   assert.doesNotMatch(selectors,/#fishingHud/);
  }
 }
});
