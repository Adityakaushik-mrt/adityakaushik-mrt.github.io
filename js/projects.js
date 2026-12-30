/**
 * Loads data/projects.json, renders category filters and analytics-styled project cards,
 * manages the screenshot/details lightbox modal, and provides an in-memory JSON Manager
 * modal (Add / Edit / Delete + Download projects.json) without faking localStorage persistence.
 */

import {
  FILTER_CATEGORIES,
  buildDownloadJson,
  countPublishedByCategory,
  filterProjects,
  generateNextProjectId,
  getDraftProjectsForCategory,
  getPublishedProjects,
  isValidSafeUrl,
  normalizeProjectRecord,
  validateProjectInput,
} from './portfolio-utils.js';

let allProjects = [];
let activeCategory = 'All Projects';
let onCountsChange = null;
let editingProjectId = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function createIcon(type) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = (d) => {
    const p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  };

  if (type === 'github') {
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('stroke', 'none');
    path('M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.39 9.51 19.53C7 20.08 6.35 18.43 6.35 18.43C5.9 17.25 5.24 16.94 5.24 16.94C4.33 16.31 5.31 16.32 5.31 16.32C6.31 16.39 6.84 17.37 6.84 17.37C7.73 18.93 9.18 18.48 9.75 18.22C9.84 17.56 10.1 17.11 10.38 16.86C8.16 16.6 5.82 15.72 5.82 11.81C5.82 10.7 6.21 9.79 6.86 9.08C6.75 8.82 6.41 7.77 6.96 6.36C6.96 6.36 7.8 6.08 9.5 7.26C10.3 7.03 11.15 6.92 12 6.91C12.85 6.92 13.7 7.03 14.5 7.26C16.2 6.08 17.04 6.36 17.04 6.36C17.59 7.77 17.25 8.82 17.14 9.08C17.79 9.79 18.18 10.7 18.18 11.81C18.18 15.73 15.84 16.6 13.61 16.85C13.97 17.17 14.29 17.79 14.29 18.74C14.29 20.11 14.28 21.11 14.28 21.44C14.28 21.71 14.46 22.03 14.97 21.93C18.93 20.57 21.8 16.75 21.8 12.23C21.8 6.58 17.32 2 12 2Z');
  } else if (type === 'demo') {
    path('M15 3h6v6');
    path('M10 14 21 3');
    path('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6');
  } else if (type === 'zoom') {
    path('M15 3h6v6');
    path('M9 21H3v-6');
    path('m21 3-7 7');
    path('m3 21 7-7');
  } else if (type === 'code') {
    path('m16 18 6-6-6-6');
    path('m8 6-6 6 6 6');
  }
  return svg;
}

/**
 * Generates an intentional visual analytical preview panel for projects
 * that do not have a screenshot image yet (e.g., SQL query case studies).
 */
function createAnalyticalCover(project) {
  const cover = el('div', 'project-sql-cover');
  const top = el('div', 'sql-cover-top');
  top.appendChild(el('span', 'sql-cover-label', project.category));
  top.appendChild(createIcon('code'));
  cover.appendChild(top);

  const lines = el('div', 'sql-cover-lines');
  const previewRows = (project.highlights && project.highlights.length > 0)
    ? project.highlights.slice(0, 3)
    : ['Structured schema & joins', 'Aggregations & CTEs', 'Business problem analysis'];

  previewRows.forEach((text, i) => {
    const row = el('div', 'sql-cover-row');
    row.appendChild(el('span', 'sql-cover-num tabular-nums', `0${i + 1}`));
    row.appendChild(el('span', 'sql-cover-text', text));
    lines.appendChild(row);
  });

  cover.appendChild(lines);
  return cover;
}

function buildFilterBar() {
  const container = document.getElementById('project-filters');
  if (!container) return;
  container.replaceChildren();

  const counts = countPublishedByCategory(allProjects);

  FILTER_CATEGORIES.forEach((category) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-btn${activeCategory === category ? ' is-active' : ''}`;
    btn.setAttribute('aria-pressed', String(activeCategory === category));

    const label = el('span', 'filter-btn-label', category);
    const count = el('span', 'filter-btn-count tabular-nums', String(counts[category] ?? 0));
    btn.append(label, count);

    btn.addEventListener('click', () => {
      activeCategory = category;
      buildFilterBar();
      renderProjectGrid();
    });

    container.appendChild(btn);
  });
}

function renderProjectCard(project) {
  const card = el('article', 'project-card');

  // Visual Preview Header
  const media = el('button', 'project-media');
  media.type = 'button';
  media.setAttribute('aria-label', `Inspect details for ${project.title}`);
  media.addEventListener('click', () => openProjectModal(project));

  const hasValidImage = project.image && isValidSafeUrl(project.image, true);
  if (hasValidImage) {
    const img = document.createElement('img');
    img.src = project.image;
    img.alt = project.image_alt || `${project.title} preview`;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.className = 'project-image';
    img.addEventListener('error', () => {
      img.remove();
      media.appendChild(createAnalyticalCover(project));
    });
    media.appendChild(img);
  } else {
    media.appendChild(createAnalyticalCover(project));
  }

  const zoomHint = el('span', 'project-media-hint');
  zoomHint.append(createIcon('zoom'), el('span', '', hasValidImage ? 'Preview' : 'Details'));
  media.appendChild(zoomHint);

  // Body
  const body = el('div', 'project-body');

  const meta = el('div', 'project-meta');
  meta.appendChild(el('span', 'project-category-text', project.category));
  if (project.featured) {
    const sep = el('span', 'meta-sep', '·');
    sep.setAttribute('aria-hidden', 'true');
    meta.append(sep, el('span', 'project-featured-text', 'Featured'));
  }

  const title = el('h3', 'project-title', project.title);
  const desc = el('p', 'project-description', project.description);

  // Compact verified KPI strip inside card if provided in projects.json
  let metricsStrip = null;
  if (Array.isArray(project.metrics) && project.metrics.length > 0) {
    metricsStrip = el('div', 'project-metrics-strip');
    project.metrics.slice(0, 2).forEach((m) => {
      const box = el('div', 'project-metric-item');
      box.appendChild(el('span', 'project-metric-label', m.label));
      box.appendChild(el('span', 'project-metric-value tabular-nums', m.value));
      metricsStrip.appendChild(box);
    });
  }

  // Tech tags (clean rectangular muted tags, no candy pills)
  const techList = el('ul', 'project-tech-list');
  (project.technologies || []).slice(0, 4).forEach((tech) => {
    techList.appendChild(el('li', 'project-tech-tag', tech));
  });

  // Actions — hide missing URLs strictly as requested
  const actions = el('div', 'project-actions');
  const hasGithub = project.github_url && isValidSafeUrl(project.github_url, false);
  const hasDemo = project.demo_url && isValidSafeUrl(project.demo_url, false);

  if (hasGithub) {
    const ghLink = document.createElement('a');
    ghLink.className = 'btn btn-secondary btn-sm';
    ghLink.href = project.github_url;
    ghLink.target = '_blank';
    ghLink.rel = 'noopener noreferrer';
    ghLink.append(createIcon('github'), el('span', '', 'GitHub'));
    actions.appendChild(ghLink);
  }

  if (hasDemo) {
    const demoLink = document.createElement('a');
    demoLink.className = 'btn btn-primary btn-sm';
    demoLink.href = project.demo_url;
    demoLink.target = '_blank';
    demoLink.rel = 'noopener noreferrer';
    demoLink.append(createIcon('demo'), el('span', '', 'Live Demo'));
    actions.appendChild(demoLink);
  }

  const detailsBtn = document.createElement('button');
  detailsBtn.type = 'button';
  detailsBtn.className = hasGithub || hasDemo ? 'btn btn-ghost btn-sm' : 'btn btn-secondary btn-sm';
  detailsBtn.textContent = 'View Details';
  detailsBtn.addEventListener('click', () => openProjectModal(project));
  actions.appendChild(detailsBtn);

  body.append(meta, title, desc);
  if (metricsStrip) body.appendChild(metricsStrip);
  body.append(techList, actions);

  card.append(media, body);
  return card;
}

function renderProjectGrid() {
  const grid = document.getElementById('projects-grid');
  const summary = document.getElementById('projects-summary-text');
  if (!grid) return;
  grid.replaceChildren();

  const matching = filterProjects(allProjects, activeCategory);
  const drafts = getDraftProjectsForCategory(allProjects, activeCategory);

  if (summary) {
    const totalPub = getPublishedProjects(allProjects).length;
    summary.textContent =
      activeCategory === 'All Projects'
        ? `Showing all ${totalPub} published projects`
        : `Showing ${matching.length} published project${matching.length === 1 ? '' : 's'} in ${activeCategory}`;
  }

  if (matching.length === 0) {
    const empty = el('div', 'projects-empty-state');
    if (drafts.length > 0) {
      const draft = drafts[0];
      empty.appendChild(el('p', 'empty-kicker', `${activeCategory} Draft Reserved`));
      empty.appendChild(el('h3', 'empty-title', `${activeCategory} project entry is unpublished`));
      empty.appendChild(
        el(
          'p',
          'empty-desc',
          draft.draft_note ||
            'A draft entry is prepared in data/projects.json. Add your actual project title, description, screenshot, and links, then set published to true.'
        )
      );
      const btnRow = el('div', 'empty-actions');
      const manageBtn = document.createElement('button');
      manageBtn.type = 'button';
      manageBtn.className = 'btn btn-primary btn-sm';
      manageBtn.textContent = 'Prepare Project JSON';
      manageBtn.addEventListener('click', () => openJsonManagerModal(draft.id));

      const showAllBtn = document.createElement('button');
      showAllBtn.type = 'button';
      showAllBtn.className = 'btn btn-secondary btn-sm';
      showAllBtn.textContent = 'View All Projects';
      showAllBtn.addEventListener('click', () => {
        activeCategory = 'All Projects';
        buildFilterBar();
        renderProjectGrid();
      });

      btnRow.append(manageBtn, showAllBtn);
      empty.appendChild(btnRow);
    } else {
      empty.appendChild(el('h3', 'empty-title', `No published projects in ${activeCategory} yet`));
      empty.appendChild(
        el('p', 'empty-desc', 'Add a project in data/projects.json or choose another category filter.')
      );
    }
    grid.appendChild(empty);
    return;
  }

  matching.forEach((project) => {
    grid.appendChild(renderProjectCard(project));
  });
}

function openProjectModal(project) {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

  const titleEl = document.getElementById('project-modal-title');
  const metaEl = document.getElementById('project-modal-meta');
  const descEl = document.getElementById('project-modal-desc');
  const mediaWrap = document.getElementById('project-modal-media');
  const metricsWrap = document.getElementById('project-modal-metrics');
  const highlightsWrap = document.getElementById('project-modal-highlights');
  const techWrap = document.getElementById('project-modal-tech');
  const actionsWrap = document.getElementById('project-modal-actions');

  if (titleEl) titleEl.textContent = project.title;
  if (metaEl) metaEl.textContent = (project.categories || [project.category]).join(' · ');
  if (descEl) descEl.textContent = project.description;

  if (mediaWrap) {
    mediaWrap.replaceChildren();
    if (project.image && isValidSafeUrl(project.image, true)) {
      const img = document.createElement('img');
      img.src = project.image;
      img.alt = project.image_alt || `${project.title} full preview`;
      img.referrerPolicy = 'no-referrer';
      img.className = 'modal-preview-img';
      img.addEventListener('error', () => {
        img.remove();
        mediaWrap.appendChild(createAnalyticalCover(project));
      });
      mediaWrap.appendChild(img);
    } else {
      mediaWrap.appendChild(createAnalyticalCover(project));
    }
  }

  if (metricsWrap) {
    metricsWrap.replaceChildren();
    if (Array.isArray(project.metrics) && project.metrics.length > 0) {
      metricsWrap.hidden = false;
      project.metrics.forEach((m) => {
        const card = el('div', 'modal-metric-card');
        card.appendChild(el('span', 'modal-metric-label', m.label));
        card.appendChild(el('strong', 'modal-metric-value tabular-nums', m.value));
        metricsWrap.appendChild(card);
      });
    } else {
      metricsWrap.hidden = true;
    }
  }

  if (highlightsWrap) {
    highlightsWrap.replaceChildren();
    if (Array.isArray(project.highlights) && project.highlights.length > 0) {
      highlightsWrap.hidden = false;
      highlightsWrap.appendChild(el('h4', 'modal-section-heading', 'Key Analysis Highlights'));
      const ul = el('ul', 'modal-highlights-list');
      project.highlights.forEach((item) => {
        ul.appendChild(el('li', '', item));
      });
      highlightsWrap.appendChild(ul);
    } else {
      highlightsWrap.hidden = true;
    }
  }

  if (techWrap) {
    techWrap.replaceChildren();
    (project.technologies || []).forEach((tech) => {
      techWrap.appendChild(el('li', 'project-tech-tag', tech));
    });
  }

  if (actionsWrap) {
    actionsWrap.replaceChildren();
    if (project.github_url && isValidSafeUrl(project.github_url, false)) {
      const gh = document.createElement('a');
      gh.className = 'btn btn-secondary';
      gh.href = project.github_url;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.append(createIcon('github'), el('span', '', 'View on GitHub'));
      actionsWrap.appendChild(gh);
    }
    if (project.demo_url && isValidSafeUrl(project.demo_url, false)) {
      const demo = document.createElement('a');
      demo.className = 'btn btn-primary';
      demo.href = project.demo_url;
      demo.target = '_blank';
      demo.rel = 'noopener noreferrer';
      demo.append(createIcon('demo'), el('span', '', 'Open Live Demo'));
      actionsWrap.appendChild(demo);
    }
  }

  modal.hidden = false;
  document.body.classList.add('modal-open');
  modal.querySelector('[data-close-modal]')?.focus();
}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (document.getElementById('json-manager-modal')?.hidden !== false) {
    document.body.classList.remove('modal-open');
  }
}

/* ==========================================================================
   In-Memory JSON Manager Modal (No fake localStorage persistence)
   Lets the owner preview Add/Edit/Delete and download updated data/projects.json
   ========================================================================== */

function clearManagerErrors() {
  document.querySelectorAll('[data-jm-error]').forEach((node) => {
    node.textContent = '';
  });
}

function populateManagerForm(project = null) {
  editingProjectId = project ? project.id : null;
  const heading = document.getElementById('jm-form-heading');
  const titleInput = document.getElementById('jm-title');
  const categorySelect = document.getElementById('jm-category');
  const descInput = document.getElementById('jm-description');
  const techInput = document.getElementById('jm-technologies');
  const imageInput = document.getElementById('jm-image');
  const githubInput = document.getElementById('jm-github');
  const demoInput = document.getElementById('jm-demo');
  const publishedInput = document.getElementById('jm-published');
  const featuredInput = document.getElementById('jm-featured');
  const submitBtn = document.getElementById('jm-submit-btn');

  clearManagerErrors();

  if (project) {
    if (heading) heading.textContent = `Edit Project (${project.id})`;
    if (titleInput) titleInput.value = project.title || '';
    if (categorySelect) categorySelect.value = project.category || 'Power BI';
    if (descInput) descInput.value = project.description || '';
    if (techInput) techInput.value = (project.technologies || []).join(', ');
    if (imageInput) imageInput.value = project.image || '';
    if (githubInput) githubInput.value = project.github_url || '';
    if (demoInput) demoInput.value = project.demo_url || '';
    if (publishedInput) publishedInput.checked = project.published === true;
    if (featuredInput) featuredInput.checked = Boolean(project.featured);
    if (submitBtn) submitBtn.textContent = 'Update in Preview';
  } else {
    if (heading) heading.textContent = 'Add New Project';
    if (titleInput) titleInput.value = '';
    if (categorySelect) categorySelect.value = 'Power BI';
    if (descInput) descInput.value = '';
    if (techInput) techInput.value = '';
    if (imageInput) imageInput.value = '';
    if (githubInput) githubInput.value = '';
    if (demoInput) demoInput.value = '';
    if (publishedInput) publishedInput.checked = true;
    if (featuredInput) featuredInput.checked = false;
    if (submitBtn) submitBtn.textContent = 'Add to Preview';
  }
}

function renderManagerList() {
  const list = document.getElementById('jm-project-list');
  if (!list) return;
  list.replaceChildren();

  allProjects.forEach((project) => {
    const row = el('div', 'jm-list-row');
    const info = el('div', 'jm-list-info');
    const displayTitle = project.title ? project.title : `${project.category} Draft (Unpublished)`;
    info.appendChild(el('strong', 'jm-list-title', displayTitle));
    info.appendChild(
      el(
        'span',
        'jm-list-meta',
        `${project.id} · ${project.category} · ${project.published ? 'Published' : 'Draft'}`
      )
    );

    const btns = el('div', 'jm-list-actions');
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-secondary btn-xs';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', `Edit ${displayTitle}`);
    editBtn.addEventListener('click', () => populateManagerForm(project));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger-ghost btn-xs';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', `Delete ${displayTitle}`);
    delBtn.addEventListener('click', () => {
      allProjects = allProjects.filter((item) => item.id !== project.id);
      if (editingProjectId === project.id) populateManagerForm(null);
      syncAllViews();
      renderManagerList();
      showManagerNotice(`Removed "${displayTitle}" from preview. Download projects.json to save to GitHub.`);
    });

    btns.append(editBtn, delBtn);
    row.append(info, btns);
    list.appendChild(row);
  });
}

function showManagerNotice(message) {
  const notice = document.getElementById('jm-notice');
  if (notice) notice.textContent = message;
}

function openJsonManagerModal(preselectId = null) {
  const modal = document.getElementById('json-manager-modal');
  if (!modal) return;
  renderManagerList();
  const target = preselectId ? allProjects.find((p) => p.id === preselectId) : null;
  populateManagerForm(target || null);
  showManagerNotice(
    'Edits here update the live preview in memory only — browser storage is not used. Download projects.json and commit it to GitHub to publish permanently.'
  );
  modal.hidden = false;
  document.body.classList.add('modal-open');
}

function closeJsonManagerModal() {
  const modal = document.getElementById('json-manager-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (document.getElementById('project-modal')?.hidden !== false) {
    document.body.classList.remove('modal-open');
  }
}

function syncAllViews() {
  buildFilterBar();
  renderProjectGrid();
  if (typeof onCountsChange === 'function') {
    const pub = getPublishedProjects(allProjects).length;
    const drafts = allProjects.length - pub;
    onCountsChange(pub, drafts);
  }
}

export function bindProjectEvents() {
  // Lightbox modal close
  const projectModal = document.getElementById('project-modal');
  projectModal?.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeProjectModal);
  });
  projectModal?.addEventListener('click', (event) => {
    if (event.target === projectModal) closeProjectModal();
  });

  // Open JSON manager button
  document.getElementById('open-json-manager-btn')?.addEventListener('click', () => {
    openJsonManagerModal();
  });

  // JSON manager modal close
  const jmModal = document.getElementById('json-manager-modal');
  jmModal?.querySelectorAll('[data-close-jm]').forEach((btn) => {
    btn.addEventListener('click', closeJsonManagerModal);
  });
  jmModal?.addEventListener('click', (event) => {
    if (event.target === jmModal) closeJsonManagerModal();
  });

  document.getElementById('jm-reset-form-btn')?.addEventListener('click', () => {
    populateManagerForm(null);
  });

  // Add / Edit project form submit
  const jmForm = document.getElementById('jm-form');
  jmForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearManagerErrors();

    const result = validateProjectInput({
      title: document.getElementById('jm-title')?.value,
      category: document.getElementById('jm-category')?.value,
      description: document.getElementById('jm-description')?.value,
      technologies: document.getElementById('jm-technologies')?.value,
      image: document.getElementById('jm-image')?.value,
      github_url: document.getElementById('jm-github')?.value,
      demo_url: document.getElementById('jm-demo')?.value,
      published: document.getElementById('jm-published')?.checked,
      featured: document.getElementById('jm-featured')?.checked,
    });

    if (!result.valid) {
      Object.entries(result.errors).forEach(([field, msg]) => {
        const errNode = document.querySelector(`[data-jm-error="${field}"]`);
        if (errNode) errNode.textContent = msg;
      });
      return;
    }

    if (editingProjectId) {
      const existing = allProjects.find((p) => p.id === editingProjectId) || null;
      const updated = normalizeProjectRecord(result.cleaned, editingProjectId, existing);
      allProjects = allProjects.map((p) => (p.id === editingProjectId ? updated : p));
      showManagerNotice(`Updated "${updated.title}" in preview. Download projects.json to save permanently.`);
    } else {
      const nextId = generateNextProjectId(allProjects);
      const created = normalizeProjectRecord(result.cleaned, nextId, null);
      allProjects = [created, ...allProjects];
      showManagerNotice(`Added "${created.title}" (${nextId}) to preview. Download projects.json to save permanently.`);
    }

    populateManagerForm(null);
    renderManagerList();
    syncAllViews();
  });

  // Download updated projects.json
  document.getElementById('jm-download-btn')?.addEventListener('click', () => {
    const jsonText = buildDownloadJson(allProjects);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projects.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showManagerNotice('Downloaded projects.json. Replace data/projects.json in your GitHub repository to publish.');
  });

  // Global Escape key close
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeProjectModal();
      closeJsonManagerModal();
    }
  });
}

export async function loadAndRenderProjects(countCallback) {
  onCountsChange = countCallback;
  const grid = document.getElementById('projects-grid');

  try {
    const response = await fetch('data/projects.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Unable to load data/projects.json (HTTP ${response.status}).`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('data/projects.json must contain a JSON array.');
    }
    allProjects = data;
    syncAllViews();
  } catch (error) {
    if (grid) {
      grid.replaceChildren();
      const errBox = el('div', 'projects-empty-state');
      errBox.appendChild(el('h3', 'empty-title', 'Could not load project portfolio'));
      errBox.appendChild(
        el(
          'p',
          'empty-desc',
          error instanceof Error ? error.message : 'Ensure data/projects.json is served over HTTP.'
        )
      );
      grid.appendChild(errBox);
    }
  }
}
