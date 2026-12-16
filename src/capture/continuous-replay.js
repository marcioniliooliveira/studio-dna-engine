'use strict';

// Trusted engine code. The model contains values only; no callback/easing source is executed.
function installContinuousReplay(root, model) {
  const view = root.ownerDocument.defaultView;
  const ids = new Set(), tracks = model.tracks.map(track => {
    if (ids.has(track.id)) throw new Error('CONTINUOUS_TRACK_DUPLICATE'); ids.add(track.id);
    const nodes = root.querySelectorAll(`[data-continuous-id="${track.id}"]`);
    if (nodes.length !== 1 || track.knots.length < 3) throw new Error('CONTINUOUS_TRACK_INVALID');
    return { ...track, element: nodes[0] };
  });
  let progress = 0, frame = null, started = 0, initial = 0, direction = 1, disposed = false;
  function seek(value) {
    if (disposed || !Number.isFinite(value) || value < 0 || value > 1) throw new Error('CONTINUOUS_PROGRESS_INVALID');
    progress = value;
    for (const track of tracks) {
      let i = track.knots.findIndex(point => point.progress >= value); i = Math.max(1, i);
      const a = track.knots[i - 1], b = track.knots[i], mix = (value - a.progress) / (b.progress - a.progress);
      const values = a.values.map((v, n) => v + (b.values[n] - v) * mix);
      const text = track.unit === 'alpha-gradient'
        ? `linear-gradient(${track.literals[0]}, ${values.map((alpha, index) => `rgba(0, 0, 0, ${Math.max(0, Math.min(1, alpha))}) ${index / (values.length - 1) * 100}%`).join(', ')})`
        : values.map((value, index) => track.literals[index] + value).join('') + track.literals.at(-1);
      track.element.style.setProperty(track.property, text);
    }
    return progress;
  }
  function pause() { if (frame !== null) view.cancelAnimationFrame(frame); frame = null; return progress; }
  function tick(now) {
    seek(Math.max(0, Math.min(1, initial + direction * (now - started) / model.driver.durationMs)));
    frame = progress > 0 && progress < 1 ? view.requestAnimationFrame(tick) : null;
  }
  function play(backwards = false) { pause(); initial = progress; direction = backwards ? -1 : 1; started = view.performance.now(); frame = view.requestAnimationFrame(tick); }
  seek(0);
  return { seek, play, pause, get progress() { return progress; }, dispose() { pause(); disposed = true; } };
}
module.exports = { installContinuousReplay };
