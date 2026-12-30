/**
 * Pure, DOM-free portfolio data utilities shared by the browser UI and Node unit tests.
 */

export const FILTER_CATEGORIES = [
  'All Projects',
  'SQL',
  'Python',
  'Power BI',
  'Tableau',
  'Excel',
  'Data Analytics',
];

export const FORM_CATEGORIES = [
  'SQL',
  'Python',
  'Power BI',
  'Tableau',
  'Excel',
  'Data Analytics',
];

/**
 * Validates that a URL uses http/https (or optional relative asset paths).
 * Rejects javascript:, data:, vbscript:, and malformed strings.
 */
export function isValidSafeUrl(rawUrl, allowRelative = false) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;

  if (allowRelative) {
    const isSafeRelative =
      trimmed.startsWith('assets/') ||
      trimmed.startsWith('./assets/') ||
      trimmed.startsWith('./data/') ||
      trimmed.startsWith('data/');
    if (isSafeRelative) {
      return !/[\s<>'"]/.test(trimmed) && !trimmed.includes('..');
    }
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Returns only published projects with a valid non-empty title.
 */
export function getPublishedProjects(projects) {
  if (!Array.isArray(projects)) return [];
  return projects.filter(
    (project) =>
      project &&
      typeof project === 'object' &&
      project.published === true &&
      typeof project.title === 'string' &&
      project.title.trim().length > 0
  );
}

/**
 * Returns unpublished draft entries matching a specific category (e.g. Tableau draft).
 */
export function getDraftProjectsForCategory(projects, category) {
  if (!Array.isArray(projects) || !category || category === 'All Projects') {
    return [];
  }
  return projects.filter(
    (project) =>
      project &&
      typeof project === 'object' &&
      project.published !== true &&
      (project.category === category ||
        (Array.isArray(project.categories) && project.categories.includes(category)))
  );
}

/**
 * Checks whether a project matches the active filter category.
 */
export function matchesCategory(project, selectedCategory) {
  if (!project || typeof project !== 'object') return false;
  if (!selectedCategory || selectedCategory === 'All Projects') return true;
  if (project.category === selectedCategory) return true;
  if (Array.isArray(project.categories) && project.categories.includes(selectedCategory)) {
    return true;
  }
  if (
    selectedCategory === 'Data Analytics' &&
    Array.isArray(project.technologies) &&
    project.technologies.some((tech) => /analytics|eda|data/i.test(String(tech)))
  ) {
    return true;
  }
  return false;
}

/**
 * Filters published projects by selected category without mutating the source list.
 */
export function filterProjects(projects, selectedCategory) {
  const published = getPublishedProjects(projects);
  return published.filter((project) => matchesCategory(project, selectedCategory));
}

/**
 * Counts published projects for each filter category.
 */
export function countPublishedByCategory(projects) {
  const counts = {};
  for (const category of FILTER_CATEGORIES) {
    counts[category] = filterProjects(projects, category).length;
  }
  return counts;
}

/**
 * Validates fields submitted via the project JSON builder modal.
 */
export function validateProjectInput(input = {}) {
  const errors = {};
  const title = String(input.title || '').trim();
  const category = String(input.category || '').trim();
  const description = String(input.description || '').trim();
  const image = String(input.image || '').trim();
  const github_url = String(input.github_url || '').trim();
  const demo_url = String(input.demo_url || '').trim();
  const technologiesRaw = Array.isArray(input.technologies)
    ? input.technologies.join(', ')
    : String(input.technologies || '');
  const technologies = technologiesRaw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (!title) {
    errors.title = 'Please enter a project title.';
  } else if (title.length < 3) {
    errors.title = 'Project title must be at least 3 characters.';
  }

  if (!FORM_CATEGORIES.includes(category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!description) {
    errors.description = 'Please enter a project description.';
  } else if (description.length < 15) {
    errors.description = 'Description must be at least 15 characters.';
  }

  if (image && !isValidSafeUrl(image, true)) {
    errors.image = 'Use a valid https:// URL or relative assets/ path.';
  }

  if (github_url && !isValidSafeUrl(github_url, false)) {
    errors.github_url = 'Enter a valid http(s):// GitHub repository URL.';
  }

  if (demo_url && !isValidSafeUrl(demo_url, false)) {
    errors.demo_url = 'Enter a valid http(s):// live demo URL.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      title,
      category,
      description,
      image,
      technologies: technologies.length > 0 ? technologies : [category],
      github_url,
      demo_url,
      featured: Boolean(input.featured),
      published: input.published !== false,
    },
  };
}

/**
 * Generates the next sequential project ID such as project-010.
 */
export function generateNextProjectId(projects) {
  let maxNum = 0;
  if (Array.isArray(projects)) {
    for (const p of projects) {
      const match = /^project-(\d+)$/.exec(String(p?.id || ''));
      if (match) {
        const value = Number.parseInt(match[1], 10);
        if (value > maxNum) maxNum = value;
      }
    }
  }
  return `project-${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Produces a normalized project record matching data/projects.json schema.
 */
export function normalizeProjectRecord(cleaned, id, existing = null) {
  const category = cleaned.category;
  const extraCategories = Array.isArray(existing?.categories)
    ? existing.categories.filter((c) => c !== existing.category)
    : [];
  const categories = Array.from(
    new Set([category, ...(category === 'Data Analytics' ? [] : ['Data Analytics']), ...extraCategories])
  );

  return {
    id,
    title: cleaned.title,
    category,
    categories,
    description: cleaned.description,
    image: cleaned.image,
    image_alt: existing?.image_alt || `${cleaned.title} screenshot`,
    technologies: cleaned.technologies,
    github_url: cleaned.github_url,
    demo_url: cleaned.demo_url,
    featured: Boolean(cleaned.featured),
    published: Boolean(cleaned.published),
    metrics: Array.isArray(existing?.metrics) ? existing.metrics : [],
    highlights: Array.isArray(existing?.highlights) ? existing.highlights : [],
  };
}

/**
 * Validates the public contact form inputs.
 */
export function validateContactForm(input = {}) {
  const errors = {};
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim();
  const subject = String(input.subject || '').trim();
  const message = String(input.message || '').trim();

  if (!name) {
    errors.name = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Please enter a subject.';
  } else if (subject.length < 3) {
    errors.subject = 'Subject must be at least 3 characters.';
  }

  if (!message) {
    errors.message = 'Please enter your message.';
  } else if (message.length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: { name, email, subject, message },
  };
}

/**
 * Formats projects JSON cleanly for export/commit to GitHub.
 */
export function buildDownloadJson(projects) {
  return `${JSON.stringify(Array.isArray(projects) ? projects : [], null, 2)}\n`;
}
