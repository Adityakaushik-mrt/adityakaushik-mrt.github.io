/**
 * Main entry point for Aditya Sharma's static portfolio website.
 * Initializes dynamic JSON content, project gallery, navigation, and contact form.
 */

import { applySiteConfig, loadSiteConfig, updatePortfolioOverviewCount } from './content.js';
import { bindProjectEvents, loadAndRenderProjects } from './projects.js';
import { validateContactForm } from './portfolio-utils.js';

let siteConfig = null;

function showToast(message, variant = 'default') {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast is-visible toast-${variant}`;
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4200);
}

function setupNavigation() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

  const setMenuOpen = (isOpen) => {
    if (!toggle || !drawer) return;
    toggle.setAttribute('aria-expanded', String(isOpen));
    drawer.hidden = !isOpen;
    document.body.classList.toggle('nav-open', isOpen);
  };

  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!expanded);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  const handleScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    const scrollPosition = window.scrollY + 140;
    let activeId = 'home';
    document.querySelectorAll('main section[id]').forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', target === activeId);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

function setFieldError(field, message) {
  const errEl = document.getElementById(`contact-${field}-error`);
  const inputEl = document.getElementById(`contact-${field}`);
  if (errEl) errEl.textContent = message || '';
  if (inputEl) {
    inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
}

function clearContactErrors() {
  ['name', 'email', 'subject', 'message'].forEach((field) => setFieldError(field, ''));
  const status = document.getElementById('contact-status');
  if (status) {
    status.textContent = '';
    status.className = 'contact-status';
    status.hidden = true;
  }
}

function showContactStatus(message, type) {
  const status = document.getElementById('contact-status');
  if (!status) return;
  status.textContent = message;
  status.className = `contact-status is-${type}`;
  status.hidden = false;
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  if (!form) return;

  ['name', 'email', 'subject', 'message'].forEach((field) => {
    document.getElementById(`contact-${field}`)?.addEventListener('input', () => {
      setFieldError(field, '');
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearContactErrors();

    // Honeypot check
    const honeypot = document.getElementById('contact-company')?.value || '';
    if (honeypot.trim()) {
      return;
    }

    const result = validateContactForm({
      name: document.getElementById('contact-name')?.value,
      email: document.getElementById('contact-email')?.value,
      subject: document.getElementById('contact-subject')?.value,
      message: document.getElementById('contact-message')?.value,
    });

    if (!result.valid) {
      Object.entries(result.errors).forEach(([field, msg]) => setFieldError(field, msg));
      showContactStatus('Please correct the highlighted fields and try again.', 'error');
      const firstInvalid = Object.keys(result.errors)[0];
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    const contactCfg = siteConfig?.contact || {};
    const formCfg = contactCfg.form || {};
    const recipient = contactCfg.email || 'adityakaushikmrt9560@gmail.com';
    const web3Key = (formCfg.web3forms_access_key || '').trim();
    const formspreeUrl = (formCfg.fallback_formspree_endpoint || '').trim();
    const formsubmitUrl = (formCfg.endpoint || '').trim();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      let response;

      if (web3Key && !web3Key.includes('YOUR_')) {
        response = await fetch(formCfg.web3forms_endpoint || 'https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3Key,
            name: result.cleaned.name,
            email: result.cleaned.email,
            subject: `[Portfolio] ${result.cleaned.subject}`,
            message: result.cleaned.message,
          }),
        });
      } else if (formspreeUrl && !formspreeUrl.includes('YOUR_')) {
        response = await fetch(formspreeUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(result.cleaned),
        });
      } else if (formsubmitUrl) {
        response = await fetch(formsubmitUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: result.cleaned.name,
            email: result.cleaned.email,
            _subject: `[Portfolio] ${result.cleaned.subject}`,
            message: result.cleaned.message,
            _template: 'table',
          }),
        });
      } else {
        throw new Error('No email form endpoint is configured in data/site-config.json yet.');
      }

      const payload = await response.json().catch(() => ({}));
      const success = response.ok && payload?.success !== false && payload?.success !== 'false';

      if (success) {
        form.reset();
        showContactStatus(
          'Your message has been submitted to the configured email service. Please ensure the service is activated for your Gmail inbox to complete delivery.',
          'success'
        );
        showToast('Message submitted.', 'success');
      } else {
        const msg =
          payload?.message ||
          `Email delivery could not be confirmed yet. Please email ${recipient} directly.`;
        showContactStatus(msg, 'error');
        showToast('Could not send message via form service.', 'error');
      }
    } catch {
      showContactStatus(
        `Unable to reach the email delivery service from this environment. Please email ${recipient} directly or configure Formspree/Web3Forms in data/site-config.json.`,
        'error'
      );
      showToast('Email service unreachable.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}

async function init() {
  setupNavigation();
  bindProjectEvents();
  setupContactForm();

  try {
    siteConfig = await loadSiteConfig();
    applySiteConfig(siteConfig);
  } catch (error) {
    showToast(
      error instanceof Error ? error.message : 'Failed to load site configuration.',
      'error'
    );
  }

  await loadAndRenderProjects(updatePortfolioOverviewCount);
}

init();
