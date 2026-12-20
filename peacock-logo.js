/* Neon peacock logo. [data-peacock] gets the bird; .pk-word gets letter-by-letter motion. */
(() => {
  'use strict';

  // Back to front; the beak is part of the purple feather.
  const FEATHERS = [
    ['yellow', 'M15.495 21.4447L5.67947 14.4912C3.18014 12.7175 0.710667 14.5258 0.184207 16.3918C-0.586487 19.149 1.14215 21.4447 3.85857 21.4447H15.495Z'],
    ['green', 'M30.9411 21.4448C33.6575 21.4448 35.3861 19.1491 34.6154 16.3919C34.0917 14.523 31.6195 12.7147 29.1202 14.4913L19.3047 21.4448H30.9411Z'],
    ['purple', 'M24.8515 5.26217L19.8149 17.4877L18.3766 6.86282C18.1921 5.4179 20.5041 4.52961 20.5041 4.52961C20.2925 4.03066 19.5625 4.03931 19.5625 4.03931H17.9994H17.9967C17.747 1.42635 19.9804 -0.477137 22.3902 0.105445C24.762 0.670723 25.6195 3.40771 24.8515 5.26217Z'],
    ['red', 'M16.7843 4.21235C17.1479 1.51286 14.8711 -0.4858 12.4098 0.108318C10.038 0.670712 9.18044 3.40769 9.94842 5.26503L14.9851 17.4906L16.7843 4.21235Z'],
    ['orange', 'M14.5834 19.4951L9.75027 7.7858C8.61865 5.07189 5.62271 4.73445 3.96463 6.32646C2.80045 7.44836 1.89407 10.5026 4.50195 12.3542L14.5834 19.4951Z'],
    ['blue', 'M30.2982 12.3542C32.9061 10.5055 31.9997 7.44836 30.8356 6.32646C29.1802 4.73445 26.1842 5.07189 25.0499 7.7858L20.2168 19.4951L30.2982 12.3542Z'],
  ];
  const FAN = ['yellow', 'orange', 'red', 'purple', 'blue', 'green'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const svg = `<svg class="pk-svg" viewBox="0 0 35 22" fill="none" aria-hidden="true">${FEATHERS.map(
    ([name, d]) => `<path class="pk-feather pk-${name}" style="--i:${FAN.indexOf(name)}" d="${d}"/>`
  ).join('')}<polygon class="pk-beak" points="18.0,4.1 21.1,3.7 20.9,5.1"/><g class="pk-waves"><path d="M19.8 -0.6A4.8 4.8 0 0 1 24.4 2.1"/><path d="M21 -2.1A6.8 6.8 0 0 1 26.5 1.8"/></g></svg>`;

  function play(el, className, ms) {
    if (!el || reduce.matches) return;
    el.classList.remove(className);
    void el.offsetWidth; // restart the keyframes
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), ms);
  }
  const intro = (el) => play(el, 'is-intro', 2000);
  const caw = (el) => play(el, 'is-cawing', 900);

  for (const slot of document.querySelectorAll('[data-peacock]')) slot.innerHTML = svg;
  for (const word of document.querySelectorAll('.pk-word')) {
    word.replaceChildren(...[...word.textContent].map((ch, i) => {
      const span = document.createElement('span');
      span.className = 'pk-ch';
      span.style.setProperty('--i', i);
      span.textContent = ch;
      return span;
    }));
  }
  for (const logo of document.querySelectorAll('.pk-logo')) {
    intro(logo);
    logo.addEventListener('pointerenter', () => caw(logo));
    logo.addEventListener('click', () => intro(logo));
  }

  window.PeacockLogo = { intro, caw };
})();
