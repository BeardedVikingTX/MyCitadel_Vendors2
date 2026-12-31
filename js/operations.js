(function () {
    'use strict';
    const config = window.CitadelLandingConfig;
    const util = window.CitadelLanding;
    if (!config || !util) return;
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('site-navigation');
    if (toggle && nav) {
        function setMenu(open) {
            toggle.setAttribute('aria-expanded', String(open));
            nav.classList.toggle('is-open', open);
        }
        toggle.classList.add('ready');
        nav.classList.add('is-enhanced');
        toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
        nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                toggle.focus();
            }
        });
    }
    const finishTyping = util.typeText(document.getElementById('terminal-text'), config.terminalMessage, config.typingInterval);
    const reduce = document.getElementById('reduce-motion');
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncReducedMotion() {
        if (reduce) { reduce.checked = util.prefersReducedMotion(); reduce.disabled = media.matches; }
        if (util.prefersReducedMotion()) finishTyping();
    }
    if (reduce) {
        reduce.addEventListener('change', () => {
            util.setReducedMotion(reduce.checked);
            if (reduce.checked) finishTyping();
        });
    }
    if (typeof media.addEventListener === 'function') media.addEventListener('change', syncReducedMotion);
    syncReducedMotion();
    document.addEventListener('visibilitychange', () => { if (document.hidden) finishTyping(); });
    const dialog = document.getElementById('privacy-dialog');
    if (dialog && typeof dialog.showModal === 'function') {
        let opener = null;
        document.querySelectorAll('[data-open-privacy]').forEach((button) => {
            button.hidden = false;
            button.addEventListener('click', () => {
                opener = button;
                syncReducedMotion();
                if (!dialog.open) dialog.showModal();
            });
        });
        dialog.querySelectorAll('[data-close-privacy]').forEach((button) => {
            button.addEventListener('click', () => dialog.close());
        });
        dialog.addEventListener('close', () => { if (opener) opener.focus(); });
    }
    if ('IntersectionObserver' in window && !util.prefersReducedMotion()) {
        const reveal = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    reveal.unobserve(entry.target);
                }
            });
        }, { threshold: 0.13 });
        document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
    }
})();
