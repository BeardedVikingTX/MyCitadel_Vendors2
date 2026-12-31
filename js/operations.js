/* Page-agnostic UI enhancement; no API calls or pretend authenticated state. */
(function () {
    'use strict';
    const util = window.CitadelHUD;
    const cfg = window.CitadelHUDConfig;
    if (!util || !cfg) return;
    const nav = util.byId('site-navigation');
    const toggle = util.byId('menu-toggle');
    const account = document.querySelector('.account-menu');
    function setMenu(open) {
        if (!nav || !toggle) return;
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (!open && account) account.open = false;
    }
    if (nav && toggle) {
        toggle.classList.add('ready');
        nav.classList.add('is-enhanced');
        toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
        nav.addEventListener('click', (event) => {
            if (event.target instanceof Element && event.target.closest('a')) setMenu(false);
        });
    }
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (account && account.open) {
            account.open = false;
            const summary = account.querySelector('summary');
            if (summary) summary.focus();
        } else if (toggle && toggle.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            toggle.focus();
        }
    });
    document.addEventListener('pointerdown', (event) => {
        if (account && account.open && event.target instanceof Node && !account.contains(event.target)) account.open = false;
    }, { passive: true });

    const finishTyping = util.typeSequence(util.byId('terminal-text'), cfg.terminal);
    const checkbox = util.byId('reduce-motion');
    function syncMotion() {
        if (checkbox) { checkbox.checked = util.reduced(); checkbox.disabled = util.media.matches; }
        if (util.reduced()) finishTyping();
    }
    if (checkbox) checkbox.addEventListener('change', () => { util.setReduced(checkbox.checked); syncMotion(); });
    if (typeof util.media.addEventListener === 'function') util.media.addEventListener('change', syncMotion);
    syncMotion();
    document.addEventListener('visibilitychange', () => {
        document.documentElement.dataset.pageHidden = String(document.hidden);
        if (document.hidden) finishTyping();
    });

    const dialog = util.byId('privacy-dialog');
    if (dialog && typeof dialog.showModal === 'function') {
        let opener = null;
        document.querySelectorAll('[data-open-privacy]').forEach((button) => {
            button.hidden = false;
            button.addEventListener('click', () => {
                opener = button; syncMotion();
                if (!dialog.open) dialog.showModal();
            });
        });
        dialog.querySelectorAll('[data-close-privacy]').forEach((button) => button.addEventListener('click', () => dialog.close()));
        dialog.addEventListener('close', () => { if (opener) opener.focus(); });
    }

    // Observe only elements that actually animate; never rely on JS for visibility.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.target.hasAttribute('data-motion-zone')) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
                if (entry.isIntersecting && entry.target.hasAttribute('data-reveal')) {
                    if (!util.reduced()) entry.target.classList.add('revealed');
                    if (!entry.target.hasAttribute('data-motion-zone')) observer.unobserve(entry.target);
                }
            });
        }, { threshold: .08 });
        document.querySelectorAll('[data-reveal], [data-motion-zone]').forEach((node) => observer.observe(node));
    }

    const demo = document.querySelector('.circle-demo');
    const graph = util.byId('circle-graphic');
    const controls = document.querySelector('[data-circle-controls]');
    if (demo && graph && controls) {
        let state = 'pending';
        const buttons = Array.from(controls.querySelectorAll('button[data-circle-action]'));
        function render(next) {
            if (!Object.prototype.hasOwnProperty.call(cfg.circleStates, next)) return;
            const record = cfg.circleStates[next];
            state = next;
            demo.dataset.state = next;
            graph.dataset.state = next;
            util.write('circle-status', record.title);
            util.write('circle-description', record.description);
            util.write('permission-profile', record.profile);
            util.write('permission-messages', record.messages);
            util.write('permission-discovery', record.discovery);
            buttons.forEach((button) => {
                const action = button.dataset.circleAction;
                button.disabled = action !== 'reset' && (
                    next === 'hidden' || next === 'declined' ||
                    (next === 'accepted' && (action === 'accept' || action === 'decline'))
                );
            });
        }
        controls.hidden = false;
        render('pending');
        controls.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const button = event.target.closest('button[data-circle-action]');
            if (!button || button.disabled || !controls.contains(button)) return;
            const action = button.dataset.circleAction;
            if (action === 'reset') render('pending');
            else if (action === 'accept' && state === 'pending') render('accepted');
            else if (action === 'decline' && state === 'pending') render('declined');
            else if (action === 'hide' && (state === 'pending' || state === 'accepted')) render('hidden');
            if (button.disabled) {
                const target = buttons.find((item) => !item.disabled);
                if (target) target.focus();
            }
        });
    }
})();
