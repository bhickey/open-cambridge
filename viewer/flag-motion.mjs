import * as T from "three";

// The drawings, waterfront and ground are separate lazy packs. Keep the
// callbacks on their current block so replacing it drops all old sheets.
export function flagMotion() {
  const frustum = new T.Frustum(), view = new T.Matrix4();
  const breeze = {};
  let time = 0, wait = 0;
  return (dt, camera, weather, mobile, solids, ground, river) => {
    if (!weather) return false;
    // Weather observations can straddle north. Ease along the short
    // arc without jumping the phase of waves already on the cloth.
    const ease = 1 - Math.exp(-dt * 2.4);
    breeze.from ??= weather.from;
    breeze.wind ??= weather.wind;
    breeze.from += (((weather.from - breeze.from) % 360 + 540) % 360 - 180) * ease;
    breeze.wind += (weather.wind - breeze.wind) * ease;
    if (Math.abs(breeze.wind - weather.wind) < .01) breeze.wind = weather.wind;
    breeze.gust = weather.gust;
    time += dt * Math.min(1.65, .32 + .15 * breeze.wind);
    wait += dt;
    const interval = 1 / (mobile ? 18 : 30);
    if (wait < interval) return false;
    wait %= interval;
    let ready = false, changed = false;
    for (const layer of [solids, ground, river]) {
      const flags = layer?.visible && layer.userData.flags;
      if (!flags?.length) continue;
      if (!ready) {
        frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        ready = true;
      }
      for (const wave of flags) if (wave(frustum, camera, time, breeze)) changed = true;
    }
    return changed;
  };
}
