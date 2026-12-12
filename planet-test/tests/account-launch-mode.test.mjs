import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('the game selects a local character by name; the portal preview never opens the save',()=>{
 const code=read('../planet.js'),entry=read('../index.html'),launcher=read('../../solo-start.html');
 assert.match(code,/const playMode=!isPortalPreview;/);
 assert.match(code,/if\(playMode\)\{[\s\S]+?openStandaloneSave\(selection\)/);
 assert.match(code,/isPortalPreview\?null:createLocalWorld/);
 assert.doesNotMatch(code,/AUTH_WORLD_URL|fetchAuthenticatedProfile|createSphericalPresence/);
 assert.doesNotMatch(entry,/partyOpen|onlineStatus|connectionBanner/);
 assert.match(launcher,/Войти в игру/);
 assert.doesNotMatch(launcher,/type=["']password|регистрация/i);
});
