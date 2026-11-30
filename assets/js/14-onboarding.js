'use strict';

/* First-run onboarding overlay, countdown timer, and FAQ accordion */

/* ===== ONBOARDING ===== */
let onboardTimerId = null;

function startOnboardingCountdown() {
  clearInterval(onboardTimerId);
  const btnStart = $('startAppBtn');
  const btnDetails = $('finishDetailsBtn');
  const btnFeatures = $('finishFeaturesBtn');
  const setBtns = (disabled, secs) => {
    if (btnStart) {
      btnStart.disabled = disabled;
      btnStart.textContent = disabled ? `Начать (${secs})` : 'Начать';
    }
    if (btnDetails) {
      btnDetails.disabled = disabled;
      btnDetails.textContent = disabled ? `Перейти (${secs})` : 'Перейти';
    }
    if (btnFeatures) {
      btnFeatures.disabled = disabled;
      btnFeatures.textContent = disabled ? `Начать (${secs})` : 'Начать';
    }
  };

  if (state.onboardingSeen) {
    setBtns(false, 0);
    return;
  }

  let left = 10;
  setBtns(true, left);
  onboardTimerId = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(onboardTimerId);
      onboardTimerId = null;
      setBtns(false, 0);
    } else {
      setBtns(true, left);
    }
  }, 1000);
}

function openOnboarding(toDetails) {
  const creditsHost = $('onboardCreditsGroup');
  if (creditsHost) creditsHost.innerHTML = renderCreditsRowsHtml();
  const overlay = $('onboardOverlay');
  overlay.classList.remove('show-features');
  overlay.classList.toggle('show-details', !!toDetails);
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  startOnboardingCountdown();
}

function closeOnboarding() {
  clearInterval(onboardTimerId);
  onboardTimerId = null;
  const overlay = $('onboardOverlay');
  overlay.classList.remove('open', 'show-details', 'show-features');
  overlay.setAttribute('aria-hidden', 'true');
  state.onboardingSeen = true;
  saveState();
}

$('startAppBtn').addEventListener('click', () => {
  closeOnboarding();
  if (HAS_BRIDGE && !state.account.loggedIn) openAccountSheet();
  else showToast('Добро пожаловать в Pulse');
});

$('openFeaturesBtn').addEventListener('click', () => {
  $('onboardOverlay').classList.remove('show-details');
  $('onboardOverlay').classList.add('show-features');
});
$('backFromFeaturesBtn').addEventListener('click', () => $('onboardOverlay').classList.remove('show-features'));
$('finishFeaturesBtn').addEventListener('click', () => {
  closeOnboarding();
  if (HAS_BRIDGE && !state.account.loggedIn) openAccountSheet();
});

$('openDetailsBtn').addEventListener('click', () => {
  $('onboardOverlay').classList.remove('show-features');
  $('onboardOverlay').classList.add('show-details');
});
$('backToWelcomeBtn').addEventListener('click', () => $('onboardOverlay').classList.remove('show-details'));
$('finishDetailsBtn').addEventListener('click', () => {
  closeOnboarding();
  if (HAS_BRIDGE && !state.account.loggedIn) openAccountSheet();
});

$('onboardThemeBtn').addEventListener('click', () => {
  const btn = $('onboardThemeBtn');
  btn.classList.add('spin');
  setTimeout(() => btn.classList.remove('spin'), 420);
  const current = document.documentElement.getAttribute('data-theme');
  state.themeMode = current === 'dark' ? 'light' : 'dark';
  persistPulseSettingsToBridge();
  applyTheme();
  renderSettings();
});

document.querySelectorAll('[data-faq]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const item = trigger.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('#faqList .faq-item').forEach((el) => el.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});
