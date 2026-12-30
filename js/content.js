/**
 * Loads data/site-config.json and renders all dynamic profile, asset path,
 * overview, about, skills, experience, education, certifications, and contact content.
 */

import { isValidSafeUrl } from './portfolio-utils.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function createSvgIcon(name) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = (d) => {
    const p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  };
  const rect = (x, y, w, h, rx) => {
    const r = document.createElementNS(svgNS, 'rect');
    r.setAttribute('x', x);
    r.setAttribute('y', y);
    r.setAttribute('width', w);
    r.setAttribute('height', h);
    if (rx) r.setAttribute('rx', rx);
    svg.appendChild(r);
  };
  const circle = (cx, cy, rVal) => {
    const c = document.createElementNS(svgNS, 'circle');
    c.setAttribute('cx', cx);
    c.setAttribute('cy', cy);
    c.setAttribute('r', rVal);
    svg.appendChild(c);
  };

  switch (name) {
    case 'linkedin':
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      path('M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.08 8.22C14.27 8.22 13.3 9.21 12.82 9.96V8.5H9.46C9.5 9.48 9.46 19.5 9.46 19.5H12.82V13.36C12.82 13.02 12.85 12.69 12.95 12.45C13.22 11.78 13.84 11.09 14.88 11.09C16.25 11.09 17.07 12.13 17.07 13.66V19.5H20.44V13.02Z');
      break;
    case 'github':
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      path('M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.39 9.51 19.53C7 20.08 6.35 18.43 6.35 18.43C5.9 17.25 5.24 16.94 5.24 16.94C4.33 16.31 5.31 16.32 5.31 16.32C6.31 16.39 6.84 17.37 6.84 17.37C7.73 18.93 9.18 18.48 9.75 18.22C9.84 17.56 10.1 17.11 10.38 16.86C8.16 16.6 5.82 15.72 5.82 11.81C5.82 10.7 6.21 9.79 6.86 9.08C6.75 8.82 6.41 7.77 6.96 6.36C6.96 6.36 7.8 6.08 9.5 7.26C10.3 7.03 11.15 6.92 12 6.91C12.85 6.92 13.7 7.03 14.5 7.26C16.2 6.08 17.04 6.36 17.04 6.36C17.59 7.77 17.25 8.82 17.14 9.08C17.79 9.79 18.18 10.7 18.18 11.81C18.18 15.73 15.84 16.6 13.61 16.85C13.97 17.17 14.29 17.79 14.29 18.74C14.29 20.11 14.28 21.11 14.28 21.44C14.28 21.71 14.46 22.03 14.97 21.93C18.93 20.57 21.8 16.75 21.8 12.23C21.8 6.58 17.32 2 12 2Z');
      break;
    case 'mail':
      rect('3', '5', '18', '14', '2');
      path('M3 7l9 6 9-6');
      break;
    case 'phone':
      path('M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z');
      break;
    case 'instagram':
      rect('3', '3', '18', '18', '5');
      circle('12', '12', '4');
      path('M17.5 6.5h.01');
      break;
    case 'location':
      path('M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z');
      circle('12', '10', '3');
      break;
    case 'award':
      circle('12', '8', '5');
      path('M15.477 12.89 17 22l-5-3-5 3 1.523-9.11');
      break;
    case 'graduation':
      path('M22 10 12 5 2 10l10 5 10-5Z');
      path('M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5');
      break;
    case 'chart':
      path('M3 3v18h18');
      path('M7 15v3');
      path('M12 10v8');
      path('M17 6v12');
      break;
    case 'database':
      path('M12 3c4.97 0 9 1.34 9 3s-4.03 3-9 3-9-1.34-9-3 4.03-3 9-3Z');
      path('M3 6v6c0 1.66 4.03 3 9 3s9-1.34 9-3V6');
      path('M3 12v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6');
      break;
    case 'table':
      rect('3', '3', '18', '18', '2');
      path('M3 9h18');
      path('M9 21V9');
      break;
    case 'layers':
      path('M12 2 2 7l10 5 10-5-10-5Z');
      path('m2 17 10 5 10-5');
      path('m2 12 10 5 10-5');
      break;
    case 'external':
      path('M15 3h6v6');
      path('M10 14 21 3');
      path('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6');
      break;
    default:
      circle('12', '12', '8');
  }
  return svg;
}

function createMiniSparkline(values, accent) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 84 28');
  svg.setAttribute('width', '84');
  svg.setAttribute('height', '28');
  svg.setAttribute('class', `kpi-sparkline kpi-sparkline-${accent || 'blue'}`);
  svg.setAttribute('aria-hidden', 'true');

  if (!Array.isArray(values) || values.length === 0) return svg;

  const max = Math.max(...values, 100);
  const gap = 3;
  const barWidth = (84 - gap * (values.length - 1)) / values.length;

  values.forEach((value, idx) => {
    const clamped = Math.max(12, Math.min(100, Number(value) || 0));
    const h = Math.round((clamped / max) * 24);
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(idx * (barWidth + gap)));
    rect.setAttribute('y', String(26 - h));
    rect.setAttribute('width', String(barWidth));
    rect.setAttribute('height', String(h));
    rect.setAttribute('rx', '2');
    rect.setAttribute('opacity', String(0.32 + (idx / values.length) * 0.68));
    svg.appendChild(rect);
  });

  return svg;
}

export async function loadSiteConfig() {
  const response = await fetch('data/site-config.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load site configuration (HTTP ${response.status}).`);
  }
  return response.json();
}

export function applySiteConfig(config) {
  if (!config || typeof config !== 'object') return;

  const site = config.site || {};
  const profile = config.profile || {};
  const contact = config.contact || {};

  if (site.title) {
    document.title = site.title;
  }

  // Brand wordmarks
  document.querySelectorAll('[data-bind="brand-name"]').forEach((node) => {
    node.textContent = site.brand_name || profile.name || 'Aditya Sharma';
  });

  // Hero text bindings
  const textBindings = {
    greeting: profile.greeting,
    name: profile.name,
    'primary-title': profile.primary_title,
    tagline: profile.tagline,
    'short-intro': profile.short_intro,
    location: profile.location,
    availability: profile.availability_note,
    'footer-roles': Array.isArray(profile.roles) ? profile.roles.join(' · ') : '',
    'copyright-year': site.copyright_year || String(new Date().getFullYear()),
  };

  Object.entries(textBindings).forEach(([key, value]) => {
    if (!value) return;
    document.querySelectorAll(`[data-bind="${key}"]`).forEach((node) => {
      node.textContent = value;
    });
  });

  // Split first & last name in Hero H1 for gradient emphasis
  const heroFirst = document.querySelector('[data-bind="first-name"]');
  const heroLast = document.querySelector('[data-bind="last-name"]');
  if (heroFirst && heroLast && profile.name) {
    const parts = profile.name.trim().split(/\s+/);
    heroFirst.textContent = parts[0] || '';
    heroLast.textContent = parts.slice(1).join(' ');
  }

  // Profile image — single source of truth from data/site-config.json
  const profileImg = document.querySelector('[data-bind="profile-image"]');
  const profileFallback = document.getElementById('hero-photo-fallback');
  if (profileImg && profile.profile_image && isValidSafeUrl(profile.profile_image, true)) {
    profileImg.src = profile.profile_image;
    profileImg.alt = profile.profile_image_alt || `Portrait of ${profile.name || 'Aditya Sharma'}`;
    profileImg.addEventListener('error', () => {
      profileImg.hidden = true;
      if (profileFallback) profileFallback.hidden = false;
    });
    profileImg.addEventListener('load', () => {
      profileImg.hidden = false;
      if (profileFallback) profileFallback.hidden = true;
    });
  }

  // Resume download links — single source of truth from data/site-config.json
  if (profile.resume_path && isValidSafeUrl(profile.resume_path, true)) {
    document.querySelectorAll('[data-bind="resume-link"]').forEach((anchor) => {
      anchor.setAttribute('href', profile.resume_path);
      anchor.setAttribute('download', profile.resume_filename || 'Aditya_Sharma.pdf');
    });
  }

  // Roles list in hero
  const rolesContainer = document.getElementById('hero-roles');
  if (rolesContainer && Array.isArray(profile.roles)) {
    rolesContainer.replaceChildren();
    profile.roles.forEach((role, index) => {
      if (index > 0) {
        const sep = el('span', 'meta-sep', '·');
        sep.setAttribute('aria-hidden', 'true');
        rolesContainer.appendChild(sep);
      }
      rolesContainer.appendChild(el('span', 'hero-role-item', role));
    });
  }

  // Hero social icons
  const socialsContainer = document.getElementById('hero-socials');
  if (socialsContainer) {
    socialsContainer.replaceChildren();
    const socials = [
      { label: 'LinkedIn', href: contact.linkedin, icon: 'linkedin', external: true },
      { label: 'GitHub', href: contact.github, icon: 'github', external: true },
      { label: 'Email', href: contact.email ? `mailto:${contact.email}` : '', icon: 'mail', external: false },
      { label: 'Phone', href: contact.phone_href ? `tel:${contact.phone_href}` : '', icon: 'phone', external: false },
      { label: 'Instagram', href: contact.instagram, icon: 'instagram', external: true },
    ];
    socials.forEach((item) => {
      if (!item.href) return;
      const a = document.createElement('a');
      a.className = 'social-btn';
      a.href = item.href;
      a.setAttribute('aria-label', `${item.label} — ${profile.name || 'Aditya Sharma'}`);
      if (item.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.appendChild(createSvgIcon(item.icon));
      socialsContainer.appendChild(a);
    });
  }

  // Analytics Overview KPI strip
  renderOverviewCards(config.overview_cards || []);

  // About section
  renderAbout(config.about || {});

  // Skills section
  renderSkills(config.skills || []);

  // Experience timeline
  renderExperience(config.experience || []);

  // Education & Certifications
  renderEducation(config.education || []);
  renderCertifications(config.certifications || []);

  // GitHub repositories row
  renderGithubRepos(config.github_repos || []);

  // Contact details card
  renderContactDetails(profile, contact);

  // Contact form provider note
  const noteEl = document.getElementById('contact-form-note');
  if (noteEl && contact.form?.status_note) {
    noteEl.textContent = contact.form.status_note;
  }
}

export function updatePortfolioOverviewCount(publishedCount, draftCount) {
  const metricNode = document.getElementById('kpi-metric-portfolio');
  const detailNode = document.getElementById('kpi-detail-portfolio');
  if (metricNode) {
    metricNode.textContent = `${publishedCount} Published`;
  }
  if (detailNode) {
    const draftText = draftCount > 0 ? ` plus ${draftCount} unpublished Tableau draft.` : '.';
    detailNode.textContent = `Loaded dynamically from data/projects.json${draftText}`;
  }
}

function renderOverviewCards(cards) {
  const grid = document.getElementById('overview-grid');
  if (!grid || !Array.isArray(cards)) return;
  grid.replaceChildren();

  cards.forEach((card) => {
    const article = el('article', 'kpi-card');
    const top = el('div', 'kpi-card-top');
    const label = el('span', 'kpi-label', card.label);
    top.appendChild(label);
    top.appendChild(createMiniSparkline(card.chart, card.accent));

    const metric = el('p', 'kpi-metric tabular-nums', card.metric);
    if (card.id === 'portfolio') {
      metric.id = 'kpi-metric-portfolio';
    }
    const detail = el('p', 'kpi-detail', card.detail);
    if (card.id === 'portfolio') {
      detail.id = 'kpi-detail-portfolio';
    }

    article.append(top, metric, detail);
    grid.appendChild(article);
  });
}

function renderAbout(about) {
  const summaryEl = document.getElementById('about-summary');
  const extendedEl = document.getElementById('about-extended');
  const grid = document.getElementById('about-highlights');

  if (summaryEl) summaryEl.textContent = about.summary || '';
  if (extendedEl) extendedEl.textContent = about.extended || '';

  if (!grid || !Array.isArray(about.highlights)) return;
  grid.replaceChildren();

  about.highlights.forEach((item, index) => {
    const card = el('article', 'about-card');
    const num = el('span', 'editorial-index tabular-nums', `0${index + 1}`);
    const title = el('h3', 'about-card-title', item.title);
    const desc = el('p', 'about-card-desc', item.description);
    card.append(num, title, desc);
    grid.appendChild(card);
  });
}

function renderSkills(skills) {
  const grid = document.getElementById('skills-grid');
  if (!grid || !Array.isArray(skills)) return;
  grid.replaceChildren();

  const iconMap = ['database', 'chart', 'table', 'layers'];
  skills.forEach((group, idx) => {
    const card = el('article', 'skill-card');
    const head = el('div', 'skill-card-head');
    const iconBox = el('div', 'skill-icon-box');
    iconBox.appendChild(createSvgIcon(iconMap[idx % iconMap.length]));

    const titleWrap = el('div', 'skill-title-wrap');
    titleWrap.appendChild(el('h3', 'skill-category-title', group.category));
    if (group.description) {
      titleWrap.appendChild(el('p', 'skill-category-desc', group.description));
    }
    head.append(iconBox, titleWrap);

    const list = el('ul', 'skill-tag-list');
    (group.items || []).forEach((item) => {
      list.appendChild(el('li', 'skill-tag', item));
    });

    card.append(head, list);
    grid.appendChild(card);
  });
}

function renderExperience(experience) {
  const timeline = document.getElementById('experience-timeline');
  if (!timeline || !Array.isArray(experience)) return;
  timeline.replaceChildren();

  experience.forEach((item) => {
    const entry = el('article', 'timeline-item');
    const marker = el('div', 'timeline-marker');
    marker.setAttribute('aria-hidden', 'true');

    const card = el('div', 'timeline-card');
    const header = el('div', 'timeline-header');
    const titleBlock = el('div', 'timeline-title-block');
    titleBlock.appendChild(el('h3', 'timeline-company', item.company));
    titleBlock.appendChild(el('p', 'timeline-role', item.role));

    const dates = el('span', 'timeline-dates tabular-nums', item.dates);
    header.append(titleBlock, dates);
    card.appendChild(header);

    if (Array.isArray(item.responsibilities) && item.responsibilities.length > 0) {
      const ul = el('ul', 'timeline-resp-list');
      item.responsibilities.forEach((resp) => {
        ul.appendChild(el('li', '', resp));
      });
      card.appendChild(ul);
    }

    entry.append(marker, card);
    timeline.appendChild(entry);
  });
}

function renderEducation(education) {
  const list = document.getElementById('education-list');
  if (!list || !Array.isArray(education)) return;
  list.replaceChildren();

  education.forEach((edu) => {
    const card = el('article', 'credential-card education-card');
    const iconBox = el('div', 'credential-icon');
    iconBox.appendChild(createSvgIcon('graduation'));

    const body = el('div', 'credential-body');
    const kicker = el('p', 'credential-kicker tabular-nums', edu.year);
    const title = el('h3', 'credential-title', edu.degree);
    const field = el('p', 'credential-subtitle', edu.field);
    const inst = el('p', 'credential-meta', edu.institution);
    body.append(kicker, title, field, inst);

    card.append(iconBox, body);
    list.appendChild(card);
  });
}

function renderCertifications(certifications) {
  const grid = document.getElementById('certifications-grid');
  if (!grid || !Array.isArray(certifications)) return;
  grid.replaceChildren();

  certifications.forEach((cert) => {
    const card = el('article', 'cert-card');
    const iconBox = el('div', 'cert-icon');
    iconBox.appendChild(createSvgIcon('award'));

    const body = el('div', 'cert-body');
    body.appendChild(el('p', 'cert-area', cert.area || 'Certification'));
    body.appendChild(el('h3', 'cert-title', cert.title));

    card.append(iconBox, body);
    grid.appendChild(card);
  });
}

function renderGithubRepos(repos) {
  const container = document.getElementById('github-repos-list');
  if (!container || !Array.isArray(repos)) return;
  container.replaceChildren();

  repos.forEach((repo) => {
    if (!repo?.url || !isValidSafeUrl(repo.url, false)) return;
    const link = document.createElement('a');
    link.className = 'repo-link';
    link.href = repo.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const name = el('span', 'repo-link-name', repo.name);
    const label = el('span', 'repo-link-label', repo.label);
    const wrap = el('span', 'repo-link-text');
    wrap.append(name, label);

    link.append(createSvgIcon('github'), wrap, createSvgIcon('external'));
    container.appendChild(link);
  });
}

function renderContactDetails(profile, contact) {
  const list = document.getElementById('contact-details-list');
  if (!list) return;
  list.replaceChildren();

  const rows = [
    { icon: 'location', label: 'Location', value: contact.location || profile.location, href: '' },
    {
      icon: 'mail',
      label: 'Email',
      value: contact.email,
      href: contact.email ? `mailto:${contact.email}` : '',
    },
    {
      icon: 'phone',
      label: 'Phone',
      value: contact.phone_display,
      href: contact.phone_href ? `tel:${contact.phone_href}` : '',
    },
    {
      icon: 'linkedin',
      label: 'LinkedIn',
      value: contact.linkedin ? 'linkedin.com/in/adityakaushik-mrt' : '',
      href: contact.linkedin,
      external: true,
    },
    {
      icon: 'github',
      label: 'GitHub',
      value: contact.github ? 'github.com/Adityakaushik-mrt' : '',
      href: contact.github,
      external: true,
    },
    {
      icon: 'instagram',
      label: 'Instagram',
      value: contact.instagram ? 'instagram.com/adikaushik9412' : '',
      href: contact.instagram,
      external: true,
    },
  ];

  rows.forEach((row) => {
    if (!row.value) return;
    const item = el('div', 'contact-detail-row');
    const iconWrap = el('div', 'contact-detail-icon');
    iconWrap.appendChild(createSvgIcon(row.icon));

    const content = el('div', 'contact-detail-content');
    content.appendChild(el('span', 'contact-detail-label', row.label));
    if (row.href) {
      const a = document.createElement('a');
      a.className = 'contact-detail-value';
      a.href = row.href;
      a.textContent = row.value;
      if (row.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      content.appendChild(a);
    } else {
      content.appendChild(el('span', 'contact-detail-value', row.value));
    }

    item.append(iconWrap, content);
    list.appendChild(item);
  });
}
