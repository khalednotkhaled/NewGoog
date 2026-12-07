'use strict';
/* Start-up: runs after every other script so their views and handlers are registered. */
renderNav();
{ const h = location.hash.slice(1); S.view = VIEWS[h] ? h : 'home'; }
S.live = !!clientId() && liveAccts().length > 0;
seedCache(); renderChrome(); load(true);
if (S.live) refreshQuotas().catch(() => {});
requestAnimationFrame(() => requestAnimationFrame(() => $('#nav').classList.add('ready')));
