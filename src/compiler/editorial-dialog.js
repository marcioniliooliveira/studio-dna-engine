'use strict';

const dialog = document.querySelector('#project-details');
const scrollPanel = dialog.querySelector('.dialog-scroll');
let opener;
let pagePosition;

for (const button of document.querySelectorAll('[data-open-details]')) {
  button.addEventListener('click', () => {
    opener = button;
    pagePosition = [window.scrollX, window.scrollY];
    dialog.showModal();
    scrollPanel.scrollTop = 0;
  });
}

dialog.querySelector('[data-close-details]').addEventListener('click', () => dialog.close());
const focusable = Array.from(dialog.querySelectorAll('button, [tabindex="0"]'));
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const [first, last] = [focusable[0], focusable.at(-1)];
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
});
dialog.querySelector('[data-details-start]').addEventListener('click', () => {
  scrollPanel.focus({ preventScroll: true });
  scrollPanel.scrollTop = 0;
});
dialog.addEventListener('close', () => {
  opener.focus({ preventScroll: true });
  window.scrollTo(...pagePosition);
});

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const proofImage = document.querySelector('.proof-media');
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      proofImage.classList.add('arrived');
      observer.disconnect();
    }
  }, { threshold: .2 });
  observer.observe(proofImage);
}
