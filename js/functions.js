/* DOM helpers: no HTML interpolation, storage, network, or dynamic execution. */
(function () {
    'use strict';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const byId = (id) => document.getElementById(id);
    function write(id, value) {
        const node = byId(id);
        if (node) node.textContent = String(value);
    }
    function reduced() { return media.matches || root.dataset.motion === 'reduced'; }
    function setReduced(value) {
        if (value) root.dataset.motion = 'reduced';
        else delete root.dataset.motion;
    }
    function typeSequence(node, config) {
        if (!node || !config.messages.length) return () => {};
        let message = 0, character = 0, timer = 0, stopped = false;
        function finish() {
            stopped = true;
            window.clearTimeout(timer);
            node.textContent = config.messages[config.messages.length - 1];
        }
        function step() {
            if (stopped) return;
            if (reduced() || document.hidden) { finish(); return; }
            const text = config.messages[message];
            character += 1;
            node.textContent = text.slice(0, character);
            if (character < text.length) timer = window.setTimeout(step, config.delay);
            else if (message < config.messages.length - 1) {
                timer = window.setTimeout(() => {
                    message += 1;
                    character = 0;
                    step();
                }, config.hold);
            } else stopped = true;
        }
        step();
        return finish;
    }
    window.CitadelHUD = Object.freeze({ byId, write, reduced, setReduced, typeSequence, media });
})();
