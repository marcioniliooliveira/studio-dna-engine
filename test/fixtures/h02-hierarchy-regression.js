'use strict';

function forceMessageFirst(compile, spec, media) {
  const order = ['message', 'proof', 'media'].filter(part => spec.direction.order.includes(part));
  return compile({ ...spec, direction: { ...spec.direction, order } }, media);
}

module.exports = { forceMessageFirst };
