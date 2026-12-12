// Boot: wire the renderer, install input, honor ?shot= staging for
// screenshots, and offer to continue a saved run from the title screen.
import { G, setRefresh, hasSavedRun } from './state.js';
import { render } from './render.js';
import { installInput } from './input.js';
import { applyShot } from './shots.js';

setRefresh(render);
installInput();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(shot);
} else {
  G.hasSave = hasSavedRun();
  G.screen = 'title';
}
render();
