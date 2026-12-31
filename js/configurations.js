/* PUBLIC presentation configuration. No API secrets, credentials or real accounts. */
(function () {
    'use strict';
    const freeze = Object.freeze;
    window.CitadelHUDConfig = freeze({
        release: '2.0.0-beta.3',
        environment: 'beta',
        terminal: freeze({
            messages: freeze(['Initializing Project Asgard.', 'Your Circle. Your choice.', 'Privacy is a right, not an upgrade.']),
            delay: 42, hold: 2400
        }),
        circleStates: freeze({
            pending: freeze({ title: 'Request pending', description: 'Raven has requested to join your Circle. Profile access is not granted yet.', profile: 'Locked', messages: 'Locked', discovery: 'Limited' }),
            accepted: freeze({ title: 'Connection accepted', description: 'Both illustrative Citizens can now view profiles and posts, interact with comments, and send messages.', profile: 'Allowed', messages: 'Allowed', discovery: 'Connected' }),
            declined: freeze({ title: 'Request declined', description: 'The proposed policy removes mutual visibility and prevents future connection attempts between these accounts.', profile: 'Blocked', messages: 'Blocked', discovery: 'Hidden' }),
            hidden: freeze({ title: 'Hide Me activated', description: 'The proposed policy prevents mutual discovery, messaging and content access, overriding any connection.', profile: 'Blocked', messages: 'Blocked', discovery: 'Hidden' })
        })
    });
})();
