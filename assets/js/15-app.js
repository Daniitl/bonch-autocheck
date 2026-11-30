'use strict';

/* App bootstrap, renderAllViews, init, and periodic bridge sync */

function renderAllViews() {
  renderToday();
  renderSchedule();
  renderMessages();
  renderDiary();
  renderSettings();
}

function init() {
  applyTheme();
  if (HAS_BRIDGE) {
    syncFromAndroid(true);
  } else {
    renderAllViews();
  }
  switchTab(state.activeTab);
  if (!state.onboardingSeen) {
    requestAnimationFrame(() => openOnboarding(false));
  }
}

init();
if (HAS_BRIDGE) {
  setInterval(() => syncFromAndroid(false), 2000);
}
