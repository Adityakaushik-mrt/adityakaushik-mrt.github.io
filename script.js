import {
  STORAGE_KEY,
  FILTER_CATEGORIES,
  DEFAULT_PROJECTS,
  WEB3FORMS_ENDPOINT,
  WEB3FORMS_ACCESS_KEY,
  FORMSUBMIT_ENDPOINT,
  mergeProjects,
  filterProjects,
  countProjectsByCategory,
  validateProjectForm,
  createProjectRecord,
  removeUserProject,
  extractCustomProjects,
  buildExportPayload,
  validateContactForm,
} from './js/portfolio-logic.js';

// Application State
let allProjects = [];
let activeCategory = 'All';
let pendingDeleteProjectId = null;
let lastFocusedElement = null;
let isContactSubmitting = false;

// ==========================================================================
// Storage Helpers (Projects Only — Never Contact Form Data)
// ==========================================================================
function loadProjectsFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return mergeProjects(DEFAULT_PROJECTS, []);
    const parsed = JSON.parse(raw);
    return mergeProjects(DEFAULT_PROJECTS, parsed);
  } catch {
    return mergeProjects(DEFAULT_PROJECTS, []);
  }
}

function saveCustomProjectsToStorage(projects) {
  try {
    const customOnly = extractCustomProjects(projects);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
    return true;
  } catch {
    return false;
  }
}

// ==========================================================================
// Toast Notification
// ==========================================================================
function showToast(message, type = 'default') {
  const region = document.getElementById('toast-region');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = `toast${type === 'success' ? ' toast-success' : type === 'error' ? ' toast-error' : ''}`;
  toast.textContent = message;
  region.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 4000);
}

// ==========================================================================
// Safe SVG Helper (Static Icons Only)
// ==========================================================================
function createSvgIcon(paths, viewBox = '0 0 24 24', className = 'icon icon-sm') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);

  for (const def of paths) {
    const el = document.createElementNS(ns, def.tag);
    for (const [k, v] of Object.entries(def.attrs)) {
      el.setAttribute(k, v);
    }
    svg.appendChild(el);
  }
  return svg;
}

// ==========================================================================
// Navigation: Mobile Drawer, Smooth Scrolling & Active Highlighting
// ==========================================================================
function initNavigation() {
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.hidden = !isOpen;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const next = menuToggle.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(next);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  // Active Section Highlighting via IntersectionObserver
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const currentId = entry.target.id;
            allNavLinks.forEach((link) => {
              const isMatch = link.dataset.section === currentId;
              link.classList.toggle('active', isMatch);
              if (isMatch) {
                link.setAttribute('aria-current', 'page');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        }
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

// ==========================================================================
// Image Fallback Resilience (Hero + Dynamic Project Thumbnails)
// ==========================================================================
function attachImageFallback(imgElement, fallbackUrl) {
  if (!imgElement) return;
  imgElement.addEventListener('error', () => {
    if (fallbackUrl && imgElement.dataset.fallbackApplied !== 'true') {
      imgElement.dataset.fallbackApplied = 'true';
      imgElement.src = fallbackUrl;
    }
  });
}

function initHeroImageFallback() {
  const heroImg = document.querySelector('.hero-photo');
  if (heroImg) {
    attachImageFallback(heroImg, heroImg.dataset.fallback || '');
  }
}

// ==========================================================================
// Project Portfolio Rendering (Safe DOM Construction — Zero innerHTML for Data)
// ==========================================================================
function renderFilterBar() {
  const filterBar = document.getElementById('project-filter-bar');
  if (!filterBar) return;

  const counts = countProjectsByCategory(allProjects);
  filterBar.textContent = '';

  for (const category of FILTER_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-btn';
    btn.dataset.category = category;
    btn.setAttribute('aria-pressed', String(activeCategory === category));

    const labelSpan = document.createElement('span');
    labelSpan.textContent = category;

    const countSpan = document.createElement('span');
    countSpan.className = 'filter-count';
    countSpan.textContent = `(${counts[category] ?? 0})`;

    btn.appendChild(labelSpan);
    btn.appendChild(countSpan);

    btn.addEventListener('click', () => {
      activeCategory = category;
      renderFilterBar();
      renderProjectGrid();
    });

    filterBar.appendChild(btn);
  }
}

function updateProjectCountLabel() {
  const label = document.getElementById('project-count-label');
  if (!label) return;
  const total = allProjects.length;
  label.textContent = `${total} ${total === 1 ? 'Project' : 'Projects'}`;
}

function buildNeutralCover(project) {
  const cover = document.createElement('div');
  cover.className = 'project-cover-neutral';

  const iconWrap = document.createElement('div');
  iconWrap.className = 'project-cover-icon';
  iconWrap.appendChild(
    createSvgIcon(
      [
        { tag: 'ellipse', attrs: { cx: '12', cy: '5', rx: '9', ry: '3' } },
        { tag: 'path', attrs: { d: 'M21 12c0 1.66-4 3-9 3s-9-1.34-9-3' } },
        { tag: 'path', attrs: { d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' } },
      ],
      '0 0 24 24',
      ''
    )
  );

  const coverTitle = document.createElement('p');
  coverTitle.className = 'project-cover-title';
  coverTitle.textContent =
    project.primaryCategory === 'SQL'
      ? 'SQL Query & Business Analysis'
      : `${project.primaryCategory} Portfolio Project`;

  const coverNote = document.createElement('p');
  coverNote.className = 'project-cover-note';
  coverNote.textContent =
    project.id === 'default-airflight-sql'
      ? 'Code-focused SQL repository — visual dashboard screenshot not provided.'
      : 'No preview image provided for this project.';

  cover.appendChild(iconWrap);
  cover.appendChild(coverTitle);
  cover.appendChild(coverNote);
  return cover;
}

function buildProjectThumbnail(project) {
  const wrap = document.createElement('div');
  wrap.className = 'project-thumb-wrap';

  if (project.previewImageUrl) {
    const thumbBtn = document.createElement('button');
    thumbBtn.type = 'button';
    thumbBtn.className = 'project-thumb-btn';
    thumbBtn.setAttribute('aria-label', `Enlarge preview for ${project.title}`);

    const img = document.createElement('img');
    img.src = project.previewImageUrl;
    img.alt = project.previewAlt || `${project.title} preview`;
    img.className = 'project-thumb-img';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      if (project.fallbackImageUrl && img.dataset.fallbackApplied !== 'true') {
        img.dataset.fallbackApplied = 'true';
        img.src = project.fallbackImageUrl;
      } else {
        wrap.textContent = '';
        wrap.appendChild(buildNeutralCover(project));
      }
    });

    const hint = document.createElement('span');
    hint.className = 'project-thumb-hint';
    hint.textContent = 'Click to enlarge';

    thumbBtn.appendChild(img);
    thumbBtn.appendChild(hint);
    thumbBtn.addEventListener('click', () => openPreviewModal(project));
    wrap.appendChild(thumbBtn);
  } else {
    wrap.appendChild(buildNeutralCover(project));
  }

  return wrap;
}

function buildKpiSection(project) {
  const fragment = document.createDocumentFragment();

  if (project.kpiLayout === 'grid' && Array.isArray(project.kpis) && project.kpis.length > 0) {
    const grid = document.createElement('div');
    grid.className = 'kpi-mini-grid';

    for (const kpi of project.kpis) {
      const card = document.createElement('div');
      card.className = 'kpi-mini-card';

      const lbl = document.createElement('p');
      lbl.className = 'kpi-mini-label';
      lbl.textContent = kpi.label;

      const val = document.createElement('p');
      val.className = 'kpi-mini-value';
      val.textContent = kpi.value;

      card.appendChild(lbl);
      card.appendChild(val);
      grid.appendChild(card);
    }

    fragment.appendChild(grid);
  }

  if (
    project.kpiLayout === 'financial-matrix' &&
    Array.isArray(project.kpis) &&
    project.kpis.length > 0
  ) {
    const matrix = document.createElement('div');
    matrix.className = 'financial-kpi-grid';

    for (const item of project.kpis) {
      const card = document.createElement('div');
      card.className = 'financial-kpi-card';

      const title = document.createElement('p');
      title.className = 'financial-kpi-title';
      title.textContent = item.group;

      const total = document.createElement('p');
      total.className = 'financial-kpi-total';
      total.textContent = `Total: ${item.total}`;

      const sub = document.createElement('div');
      sub.className = 'financial-kpi-sub';

      const mtd = document.createElement('span');
      mtd.textContent = `MTD: ${item.mtd}`;

      const mom = document.createElement('span');
      mom.textContent = `MoM: ${item.mom}`;

      sub.appendChild(mtd);
      sub.appendChild(mom);

      card.appendChild(title);
      card.appendChild(total);
      card.appendChild(sub);
      matrix.appendChild(card);
    }

    fragment.appendChild(matrix);
  }

  if (Array.isArray(project.insights) && project.insights.length > 0) {
    const block = document.createElement('div');
    block.className = 'insights-block';

    const heading = document.createElement('h4');
    heading.className = 'insights-heading';
    heading.textContent =
      project.kpiLayout === 'numbered-list'
        ? 'Key Business Questions Solved (11 SQL Queries)'
        : 'Key Insights';

    const isNumbered = project.kpiLayout === 'numbered-list';
    const list = document.createElement(isNumbered ? 'ol' : 'ul');
    list.className = isNumbered ? 'insights-list insights-list-numbered' : 'insights-list';

    const initialLimit = isNumbered ? 5 : project.insights.length;
    let expanded = false;

    function populateItems() {
      list.textContent = '';
      const count = expanded ? project.insights.length : initialLimit;
      for (let i = 0; i < count; i += 1) {
        const li = document.createElement('li');
        li.textContent = project.insights[i];
        list.appendChild(li);
      }
    }

    populateItems();
    block.appendChild(heading);
    block.appendChild(list);

    if (isNumbered && project.insights.length > initialLimit) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'insights-toggle-btn';
      toggleBtn.textContent = `Show all ${project.insights.length} business questions`;
      toggleBtn.setAttribute('aria-expanded', 'false');

      toggleBtn.addEventListener('click', () => {
        expanded = !expanded;
        populateItems();
        toggleBtn.setAttribute('aria-expanded', String(expanded));
        toggleBtn.textContent = expanded
          ? 'Show fewer business questions'
          : `Show all ${project.insights.length} business questions`;
      });

      block.appendChild(toggleBtn);
    }

    fragment.appendChild(block);
  }

  return fragment;
}

function buildProjectCard(project) {
  const card = document.createElement('article');
  card.className = 'project-card';
  card.dataset.projectId = project.id;

  card.appendChild(buildProjectThumbnail(project));

  const body = document.createElement('div');
  body.className = 'project-body';

  // Category kicker + optional Delete button for user-added projects only
  const metaRow = document.createElement('div');
  metaRow.className = 'project-meta-row';

  const catText = document.createElement('p');
  catText.className = 'project-category-text';
  catText.textContent = project.categoryLabel || project.primaryCategory;
  metaRow.appendChild(catText);

  if (!project.isDefault) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'project-delete-btn';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', `Delete project ${project.title}`);
    delBtn.addEventListener('click', () => openDeleteConfirmModal(project));
    metaRow.appendChild(delBtn);
  }

  const titleEl = document.createElement('h3');
  titleEl.className = 'project-title';
  titleEl.textContent = project.title;

  const descEl = document.createElement('p');
  descEl.className = 'project-description';
  descEl.textContent = project.description;

  body.appendChild(metaRow);
  body.appendChild(titleEl);
  body.appendChild(descEl);
  body.appendChild(buildKpiSection(project));

  // Two distinct action buttons
  const actions = document.createElement('div');
  actions.className = 'project-actions';

  // Button 1: View on GitHub
  if (project.githubUrl) {
    const ghLink = document.createElement('a');
    ghLink.href = project.githubUrl;
    ghLink.target = '_blank';
    ghLink.rel = 'noopener noreferrer';
    ghLink.className = 'btn btn-secondary';
    ghLink.setAttribute('aria-label', `View ${project.title} on GitHub`);
    const span = document.createElement('span');
    span.textContent = 'View on GitHub';
    ghLink.appendChild(
      createSvgIcon([
        {
          tag: 'path',
          attrs: {
            d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
          },
        },
        { tag: 'polyline', attrs: { points: '15 3 21 3 21 9' } },
        { tag: 'line', attrs: { x1: '10', y1: '14', x2: '21', y2: '3' } },
      ])
    );
    ghLink.appendChild(span);
    actions.appendChild(ghLink);
  } else {
    const ghUnavailable = document.createElement('button');
    ghUnavailable.type = 'button';
    ghUnavailable.className = 'btn btn-unavailable';
    ghUnavailable.disabled = true;
    ghUnavailable.title = 'GitHub repository URL has not been added yet.';
    ghUnavailable.textContent = 'GitHub Unavailable';
    actions.appendChild(ghUnavailable);
  }

  // Button 2: Live Preview / View Dashboard
  if (project.liveDemoUrl) {
    const liveLink = document.createElement('a');
    liveLink.href = project.liveDemoUrl;
    liveLink.target = '_blank';
    liveLink.rel = 'noopener noreferrer';
    liveLink.className = 'btn btn-primary';
    liveLink.setAttribute('aria-label', `Open live preview for ${project.title}`);
    liveLink.textContent = 'Live Preview';
    actions.appendChild(liveLink);
  } else if (project.previewImageUrl) {
    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn btn-primary';
    previewBtn.setAttribute('aria-label', `${project.previewLabel || 'View Dashboard'} for ${project.title}`);
    previewBtn.appendChild(
      createSvgIcon([
        {
          tag: 'path',
          attrs: { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' },
        },
        { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3' } },
      ])
    );
    const span = document.createElement('span');
    span.textContent = project.previewLabel || 'View Dashboard';
    previewBtn.appendChild(span);
    previewBtn.addEventListener('click', () => openPreviewModal(project));
    actions.appendChild(previewBtn);
  } else {
    const noPreview = document.createElement('button');
    noPreview.type = 'button';
    noPreview.className = 'btn btn-unavailable';
    noPreview.disabled = true;
    noPreview.title = 'Preview image or live dashboard URL is not available yet.';
    noPreview.textContent = 'Preview Not Available';
    actions.appendChild(noPreview);
  }

  body.appendChild(actions);
  card.appendChild(body);
  return card;
}

function renderProjectGrid() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const visibleProjects = filterProjects(allProjects, activeCategory);
  grid.textContent = '';

  if (visibleProjects.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'projects-empty-state';

    const heading = document.createElement('h3');
    heading.className = 'projects-empty-title';
    heading.textContent = `No ${activeCategory} projects added yet`;

    const desc = document.createElement('p');
    desc.className = 'projects-empty-desc';
    desc.textContent = `You can add a ${activeCategory} project right now using the "+ Add New Project" button, or view all projects.`;

    const btnRow = document.createElement('div');
    btnRow.className = 'projects-empty-actions';

    const showAllBtn = document.createElement('button');
    showAllBtn.type = 'button';
    showAllBtn.className = 'btn btn-secondary';
    showAllBtn.textContent = 'Show All Projects';
    showAllBtn.addEventListener('click', () => {
      activeCategory = 'All';
      renderFilterBar();
      renderProjectGrid();
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-primary';
    addBtn.textContent = `+ Add ${activeCategory} Project`;
    addBtn.addEventListener('click', () => {
      openAddProjectModal(activeCategory !== 'All' ? activeCategory : '');
    });

    btnRow.appendChild(showAllBtn);
    btnRow.appendChild(addBtn);

    empty.appendChild(heading);
    empty.appendChild(desc);
    empty.appendChild(btnRow);
    grid.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const project of visibleProjects) {
    fragment.appendChild(buildProjectCard(project));
  }
  grid.appendChild(fragment);
}

// ==========================================================================
// Modal Management (Preview Lightbox, Add Project, Delete Confirmation)
// ==========================================================================
function openModalElement(modalEl, focusTarget) {
  if (!modalEl) return;
  lastFocusedElement = document.activeElement;
  modalEl.hidden = false;
  document.body.classList.add('modal-open');
  if (focusTarget) {
    focusTarget.focus();
  }
}

function closeModalElement(modalEl) {
  if (!modalEl || modalEl.hidden) return;
  modalEl.hidden = true;

  const anyOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
    (m) => !m.hidden
  );
  if (!anyOpen) {
    document.body.classList.remove('modal-open');
  }

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function openPreviewModal(project) {
  const modal = document.getElementById('preview-modal');
  const titleEl = document.getElementById('preview-modal-title');
  const subtitleEl = document.getElementById('preview-modal-subtitle');
  const imgEl = document.getElementById('preview-modal-img');
  const closeBtn = document.getElementById('close-preview-modal');

  if (!modal || !imgEl || !project.previewImageUrl) return;

  titleEl.textContent = project.title;
  subtitleEl.textContent = project.categoryLabel || project.primaryCategory;
  imgEl.dataset.fallbackApplied = 'false';
  imgEl.src = project.previewImageUrl;
  imgEl.alt = project.previewAlt || `${project.title} preview`;

  imgEl.onerror = () => {
    if (project.fallbackImageUrl && imgEl.dataset.fallbackApplied !== 'true') {
      imgEl.dataset.fallbackApplied = 'true';
      imgEl.src = project.fallbackImageUrl;
    }
  };

  openModalElement(modal, closeBtn);
}

function clearAddProjectErrors() {
  const errorIds = [
    'project-title-error',
    'project-category-error',
    'project-description-error',
    'project-preview-url-error',
    'project-github-url-error',
    'project-live-url-error',
  ];
  for (const id of errorIds) {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  }
  const form = document.getElementById('add-project-form');
  if (form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }
}

function openAddProjectModal(preselectedCategory = '') {
  const modal = document.getElementById('add-project-modal');
  const form = document.getElementById('add-project-form');
  const titleInput = document.getElementById('project-title-input');
  const categorySelect = document.getElementById('project-category-input');

  if (!modal || !form) return;

  form.reset();
  clearAddProjectErrors();

  if (preselectedCategory && categorySelect) {
    categorySelect.value = preselectedCategory;
  }

  openModalElement(modal, titleInput);
}

function openDeleteConfirmModal(project) {
  if (project.isDefault) return;
  const modal = document.getElementById('delete-confirm-modal');
  const messageEl = document.getElementById('delete-confirm-message');
  const confirmBtn = document.getElementById('confirm-delete-btn');

  if (!modal || !messageEl) return;

  pendingDeleteProjectId = project.id;
  messageEl.textContent = `Are you sure you want to delete "${project.title}"? This removes it from your browser storage.`;
  openModalElement(modal, confirmBtn);
}

function initModals() {
  const previewModal = document.getElementById('preview-modal');
  const closePreviewBtn = document.getElementById('close-preview-modal');
  const addModal = document.getElementById('add-project-modal');
  const openAddBtn = document.getElementById('open-add-project-btn');
  const closeAddBtn = document.getElementById('close-add-project-modal');
  const cancelAddBtn = document.getElementById('cancel-add-project-btn');
  const addForm = document.getElementById('add-project-form');

  const deleteModal = document.getElementById('delete-confirm-modal');
  const closeDeleteBtn = document.getElementById('close-delete-modal');
  const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
  const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

  // Close buttons
  closePreviewBtn?.addEventListener('click', () => closeModalElement(previewModal));
  closeAddBtn?.addEventListener('click', () => closeModalElement(addModal));
  cancelAddBtn?.addEventListener('click', () => closeModalElement(addModal));
  closeDeleteBtn?.addEventListener('click', () => {
    pendingDeleteProjectId = null;
    closeModalElement(deleteModal);
  });
  cancelDeleteBtn?.addEventListener('click', () => {
    pendingDeleteProjectId = null;
    closeModalElement(deleteModal);
  });

  // Backdrop click-outside-to-close
  [previewModal, addModal, deleteModal].forEach((modal) => {
    modal?.addEventListener('click', (event) => {
      if (event.target === modal) {
        if (modal === deleteModal) pendingDeleteProjectId = null;
        closeModalElement(modal);
      }
    });
  });

  // Escape key closes any open modal
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (previewModal && !previewModal.hidden) closeModalElement(previewModal);
    if (addModal && !addModal.hidden) closeModalElement(addModal);
    if (deleteModal && !deleteModal.hidden) {
      pendingDeleteProjectId = null;
      closeModalElement(deleteModal);
    }
  });

  // Open Add New Project Modal
  openAddBtn?.addEventListener('click', () => {
    openAddProjectModal(activeCategory !== 'All' ? activeCategory : '');
  });

  // Submit Add New Project Form
  addForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAddProjectErrors();

    const rawInput = {
      title: document.getElementById('project-title-input')?.value || '',
      category: document.getElementById('project-category-input')?.value || '',
      description: document.getElementById('project-description-input')?.value || '',
      previewImageUrl: document.getElementById('project-preview-url-input')?.value || '',
      githubUrl: document.getElementById('project-github-url-input')?.value || '',
      liveDemoUrl: document.getElementById('project-live-url-input')?.value || '',
    };

    const result = validateProjectForm(rawInput);
    if (!result.valid) {
      const fieldMap = {
        title: ['project-title-input', 'project-title-error'],
        category: ['project-category-input', 'project-category-error'],
        description: ['project-description-input', 'project-description-error'],
        previewImageUrl: ['project-preview-url-input', 'project-preview-url-error'],
        githubUrl: ['project-github-url-input', 'project-github-url-error'],
        liveDemoUrl: ['project-live-url-input', 'project-live-url-error'],
      };

      let firstInvalid = null;
      for (const [key, msg] of Object.entries(result.errors)) {
        const [inputId, errorId] = fieldMap[key] || [];
        const inputEl = inputId ? document.getElementById(inputId) : null;
        const errorEl = errorId ? document.getElementById(errorId) : null;
        if (inputEl) {
          inputEl.classList.add('is-invalid');
          if (!firstInvalid) firstInvalid = inputEl;
        }
        if (errorEl) errorEl.textContent = msg;
      }
      firstInvalid?.focus();
      return;
    }

    const newProject = createProjectRecord(result.cleaned);
    allProjects = [...allProjects, newProject];
    saveCustomProjectsToStorage(allProjects);

    if (activeCategory !== 'All' && activeCategory !== newProject.primaryCategory) {
      activeCategory = 'All';
    }

    updateProjectCountLabel();
    renderFilterBar();
    renderProjectGrid();
    closeModalElement(addModal);
    showToast(`Added "${newProject.title}" to your project gallery.`, 'success');
  });

  // Confirm Delete User-Added Project
  confirmDeleteBtn?.addEventListener('click', () => {
    if (!pendingDeleteProjectId) return;
    const outcome = removeUserProject(allProjects, pendingDeleteProjectId);
    pendingDeleteProjectId = null;

    if (outcome.removed) {
      allProjects = outcome.projects;
      saveCustomProjectsToStorage(allProjects);
      updateProjectCountLabel();
      renderFilterBar();
      renderProjectGrid();
      closeModalElement(deleteModal);
      showToast('Project removed from browser storage.', 'success');
    } else {
      closeModalElement(deleteModal);
      showToast('Original default projects cannot be deleted.', 'error');
    }
  });
}

// ==========================================================================
// Export Updated Projects as Downloadable JSON
// ==========================================================================
function initExportProjects() {
  const exportBtn = document.getElementById('export-projects-btn');
  if (!exportBtn) return;

  exportBtn.addEventListener('click', () => {
    try {
      const jsonContent = buildExportPayload(allProjects);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'aditya_portfolio_projects.json';
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      showToast('Exported aditya_portfolio_projects.json successfully.', 'success');
    } catch {
      showToast('Could not export projects JSON. Please try again.', 'error');
    }
  });
}

// ==========================================================================
// Contact Form (Validation + Async FormSubmit Integration)
// ==========================================================================
function clearContactErrors() {
  const map = [
    ['contact-name', 'contact-name-error'],
    ['contact-email', 'contact-email-error'],
    ['contact-subject', 'contact-subject-error'],
    ['contact-message', 'contact-message-error'],
  ];
  for (const [inputId, errorId] of map) {
    document.getElementById(inputId)?.classList.remove('is-invalid');
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = '';
  }
}

function setContactStatus(message, type) {
  const statusEl = document.getElementById('contact-status');
  if (!statusEl) return;
  statusEl.hidden = !message;
  statusEl.textContent = message;
  const typeClass =
    type === 'success'
      ? ' is-success'
      : type === 'info'
        ? ' is-info'
        : type === 'error'
          ? ' is-error'
          : '';
  statusEl.className = `form-status${typeClass}`;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  if (!form || !submitBtn) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isContactSubmitting) return;

    clearContactErrors();
    setContactStatus('', '');

    const rawInput = {
      fullName: document.getElementById('contact-name')?.value || '',
      email: document.getElementById('contact-email')?.value || '',
      phoneOrSubject: document.getElementById('contact-subject')?.value || '',
      message: document.getElementById('contact-message')?.value || '',
      honeypot: document.getElementById('contact-honey')?.value || '',
    };

    const result = validateContactForm(rawInput);

    if (result.isSpam) {
      form.reset();
      return;
    }

    if (!result.valid) {
      const fieldMap = {
        fullName: ['contact-name', 'contact-name-error'],
        email: ['contact-email', 'contact-email-error'],
        phoneOrSubject: ['contact-subject', 'contact-subject-error'],
        message: ['contact-message', 'contact-message-error'],
      };

      let firstInvalid = null;
      for (const [key, msg] of Object.entries(result.errors)) {
        const [inputId, errorId] = fieldMap[key] || [];
        const inputEl = inputId ? document.getElementById(inputId) : null;
        const errorEl = errorId ? document.getElementById(errorId) : null;
        if (inputEl) {
          inputEl.classList.add('is-invalid');
          if (!firstInvalid) firstInvalid = inputEl;
        }
        if (errorEl) errorEl.textContent = msg;
      }
      firstInvalid?.focus();
      return;
    }

    isContactSubmitting = true;
    submitBtn.disabled = true;
    const labelSpan = submitBtn.querySelector('.btn-label');
    if (labelSpan) labelSpan.textContent = 'Sending Message...';

    try {
      const accessKey =
        form.querySelector('input[name="access_key"]')?.value?.trim() ||
        WEB3FORMS_ACCESS_KEY;

      // Primary submission via Web3Forms API
      let delivered = false;
      let activationRequired = false;
      let errorMessage = '';

      if (accessKey) {
        try {
          const web3Response = await fetch(WEB3FORMS_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              access_key: accessKey,
              subject: `Portfolio Inquiry: ${result.cleaned.phoneOrSubject}`,
              from_name: 'Aditya Sharma Portfolio',
              name: result.cleaned.fullName,
              email: result.cleaned.email,
              phone_or_subject: result.cleaned.phoneOrSubject,
              message: result.cleaned.message,
              botcheck: '',
            }),
          });

          let web3Payload = null;
          try {
            web3Payload = await web3Response.json();
          } catch {
            web3Payload = null;
          }

          if (web3Response.ok && web3Payload && web3Payload.success === true) {
            delivered = true;
          } else if (web3Payload && typeof web3Payload.message === 'string') {
            errorMessage = web3Payload.message;
          }
        } catch {
          errorMessage = 'Web3Forms network error.';
        }
      }

      // Fallback submission via FormSubmit if Web3Forms did not succeed
      if (!delivered) {
        const fsResponse = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: result.cleaned.fullName,
            email: result.cleaned.email,
            _subject: `Portfolio Inquiry: ${result.cleaned.phoneOrSubject}`,
            phone_or_subject: result.cleaned.phoneOrSubject,
            message: result.cleaned.message,
            _captcha: 'false',
            _template: 'table',
          }),
        });

        let fsPayload = null;
        try {
          fsPayload = await fsResponse.json();
        } catch {
          fsPayload = null;
        }

        const fsSucceeded =
          fsResponse.ok &&
          fsPayload &&
          (fsPayload.success === 'true' || fsPayload.success === true);
        const fsMsg =
          fsPayload && typeof fsPayload.message === 'string' ? fsPayload.message : '';

        if (fsSucceeded) {
          delivered = true;
        } else if (/activat/i.test(fsMsg)) {
          activationRequired = true;
        } else if (fsMsg) {
          errorMessage = fsMsg;
        }
      }

      if (delivered) {
        form.reset();
        setContactStatus(
          'Thank you! Your message has been sent to Aditya Sharma.',
          'success'
        );
        showToast('Message sent successfully.', 'success');
      } else if (activationRequired) {
        setContactStatus(
          'Activation required: FormSubmit has sent an "Activate Form" email to adityakaushikmrt9560@gmail.com. Open that email and click "Activate Form" to enable message delivery for this domain, then submit again.',
          'info'
        );
        showToast('Check adityakaushikmrt9560@gmail.com to activate FormSubmit.', 'default');
      } else {
        setContactStatus(
          `${errorMessage || 'Email delivery could not be completed right now.'} Please email adityakaushikmrt9560@gmail.com directly.`,
          'error'
        );
        showToast('Message could not be delivered.', 'error');
      }
    } catch {
      setContactStatus(
        'Unable to reach the email delivery service. Please check your connection or email adityakaushikmrt9560@gmail.com directly.',
        'error'
      );
      showToast('Failed to send message.', 'error');
    } finally {
      isContactSubmitting = false;
      submitBtn.disabled = false;
      if (labelSpan) labelSpan.textContent = 'Send Message';
    }
  });
}

// ==========================================================================
// Dynamic Footer Year & Initialization
// ==========================================================================
function initDynamicYear() {
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initPortfolio() {
  allProjects = loadProjectsFromStorage();
  initNavigation();
  initHeroImageFallback();
  updateProjectCountLabel();
  renderFilterBar();
  renderProjectGrid();
  initModals();
  initExportProjects();
  initContactForm();
  initDynamicYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
