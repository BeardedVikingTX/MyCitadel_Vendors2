(function () {
    'use strict';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function prefersReducedMotion() {
        return media.matches || root.dataset.motion === 'reduced';
    }
    function setReducedMotion(reduced) {
        if (reduced) root.dataset.motion = 'reduced';
        else delete root.dataset.motion;
    }
    function typeText(element, text, interval) {
        if (!element) return function () {};
        let index = 0;
        let timer = 0;
        let stopped = false;
        function finish() {
            stopped = true;
            window.clearTimeout(timer);
            element.textContent = text;
        }
        if (prefersReducedMotion() || document.hidden) {
            finish();
            return finish;
        }
        element.textContent = '';
        function step() {
            if (stopped) return;
            if (prefersReducedMotion() || document.hidden) { finish(); return; }
            index += 1;
            element.textContent = text.slice(0, index);
            if (index < text.length) timer = window.setTimeout(step, interval);
        }
        step();
        return finish;
    }
    window.CitadelLanding = Object.freeze({ prefersReducedMotion, setReducedMotion, typeText });
})();
