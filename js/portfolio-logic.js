export const STORAGE_KEY = 'adityaPortfolioProjects';

export const FILTER_CATEGORIES = [
  'All',
  'SQL',
  'Power BI',
  'Excel',
  'Python',
  'Tableau',
];

export const FORM_CATEGORIES = [
  'SQL',
  'Power BI',
  'Excel',
  'Python',
  'Tableau',
];

export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export const WEB3FORMS_ACCESS_KEY = '7087e9c4-0e08-444a-9642-971b965c6bbd';

export const FORMSUBMIT_ENDPOINT =
  'https://formsubmit.co/ajax/adityakaushikmrt9560@gmail.com';

export const DEFAULT_PROJECTS = [
  {
    id: 'default-dominos-sales-excel',
    title: "Domino's Sales Analysis – Excel",
    primaryCategory: 'Excel',
    filterCategories: ['Excel', 'SQL'],
    categoryLabel: 'Excel · SQL · Sales Analytics · Dashboard',
    description:
      "This Domino's Sales Dashboard in Microsoft Excel analyzes annual pizza retail sales across 10 major Indian cities. It tracks overall financial revenue, order volume, product mix (category, size, and individual pizza varieties), regional demand, and temporal trends by month and day of the week. Equipped with interactive slicers for Month, City, and Category to support dynamic drill-down analysis.",
    previewImageUrl: './assets/images/dominos-dashboard.jpg',
    fallbackImageUrl: 'https://i.ibb.co/rRktby8S/Domino-s.jpg',
    previewLabel: 'View Dashboard',
    previewAlt:
      "Domino's Sales Dashboard built in Microsoft Excel showing revenue trends, order trends, pizza category split, and regional performance",
    githubUrl: '',
    liveDemoUrl: '',
    kpiLayout: 'grid',
    kpis: [
      { label: 'Total Revenue', value: '₹2,72,08,403.83' },
      { label: 'Total Orders', value: '30,020' },
      { label: 'Total Pizza Sold', value: '75,372' },
      { label: 'Average Order Value', value: '₹906.34' },
    ],
    insights: [
      'Chicken vs Veg revenue contribution: 40% vs 60%',
      'Pizza size revenue contribution: 25% each',
      'Top pizza varieties: Indi Tandoori Paneer, Veg Extravaganza, Paneer Makhani',
      'Revenue by City, Monthly Revenue & Order Trends, and Revenue by Day of Week',
    ],
    isDefault: true,
  },
  {
    id: 'default-hr-analysis-python',
    title: 'HR Analysis – Python',
    primaryCategory: 'Python',
    filterCategories: ['Python'],
    categoryLabel: 'Python · Data Analytics · EDA',
    description:
      'An exploratory data analysis (EDA) and visualization dashboard built using Python. This project evaluates organizational turnover patterns, education backgrounds, marital status attrition rates, and role-based satisfaction scores to assist HR business partners in talent retention strategies.',
    previewImageUrl: './assets/images/hr-analysis.png',
    fallbackImageUrl:
      'https://raw.githubusercontent.com/Adityakaushik-mrt/Python-Repo/eb266a659321ddb04411eaa4f71ff966b150981f/HR%20Analysis/Analysis.PNG',
    previewLabel: 'View Project Preview',
    previewAlt:
      'HR Analysis Python exploratory data analysis charts displaying attrition by department, gender age group, job role, education field, marital status, and job satisfaction heatmap',
    githubUrl:
      'https://github.com/Adityakaushik-mrt/Python-Repo/tree/main/HR%20Analysis',
    liveDemoUrl: '',
    kpiLayout: 'insights',
    kpis: [],
    insights: [
      'Attrition by Department',
      'High-Risk Roles',
      'Marital Status & Turnover',
      'Workforce Pipeline',
      'Role Satisfaction',
    ],
    isDefault: true,
  },
  {
    id: 'default-airflight-sql',
    title: 'Airflight Data Analysis – SQL',
    primaryCategory: 'SQL',
    filterCategories: ['SQL'],
    categoryLabel: 'SQL · Data Analytics',
    description:
      'The main objective of this project is to strengthen SQL analytical skills by solving practical business problems using SQL queries, including aggregation, joins, Common Table Expressions (CTEs), window functions, ranking, date-based analysis, and revenue calculations.',
    previewImageUrl: '',
    fallbackImageUrl: '',
    previewLabel: 'Preview Not Available',
    previewAlt: '',
    githubUrl:
      'https://github.com/Adityakaushik-mrt/SQL-Project/tree/main/Airflight%20Data%20Analysis',
    liveDemoUrl: '',
    kpiLayout: 'numbered-list',
    kpis: [],
    insights: [
      'Find and analyze flight fares.',
      'Calculate total bookings by seat class.',
      'Calculate revenue by flight.',
      'Identify passengers with more than three bookings.',
      'Find the most popular destination airport.',
      'Calculate overall cancellation rate.',
      'Identify top flights based on booking revenue.',
      'Rank flights based on revenue.',
      'Find passengers whose latest booking was cancelled.',
      'Calculate monthly booking revenue.',
      'Calculate month-over-month revenue.',
    ],
    isDefault: true,
  },
  {
    id: 'default-bank-loan-powerbi',
    title: 'Bank Loan Analysis Dashboard – Power BI',
    primaryCategory: 'Power BI',
    filterCategories: ['Power BI'],
    categoryLabel: 'Power BI · Business Intelligence · Financial Analytics',
    description:
      'This report provides executive leadership and financial analysts with deep visibility into loan portfolios, helping distinguish between healthy assets and potential risks.',
    previewImageUrl: './assets/images/bank-loan-dashboard.png',
    fallbackImageUrl:
      'https://raw.githubusercontent.com/Adityakaushik-mrt/Power-BI--Desktop/86b6b158600783f7cf779476fa300ab920651cd3/Bank%20Loan%20Analysis/Dashboard.PNG',
    previewLabel: 'View Dashboard',
    previewAlt:
      'Bank Loan Analysis Power BI Summary Dashboard displaying loan applications, funded amount, amount received, interest rate, DTI ratio, good vs bad loans, and loan status grid',
    githubUrl:
      'https://github.com/Adityakaushik-mrt/Power-BI--Desktop/tree/main/Bank%20Loan%20Analysis',
    liveDemoUrl: '',
    kpiLayout: 'financial-matrix',
    kpis: [
      {
        group: 'Loan Applications',
        total: '38.6K',
        mtd: '4.31K',
        mom: '6.91%',
      },
      {
        group: 'Funded Amount',
        total: '₹435.8M',
        mtd: '₹53.98M',
        mom: '13.04%',
      },
      {
        group: 'Amount Received',
        total: '₹473.1M',
        mtd: '₹58.07M',
        mom: '15.84%',
      },
      {
        group: 'Average Interest Rate',
        total: '12.05%',
        mtd: '12.36%',
        mom: '3.47%',
      },
      {
        group: 'Average DTI Ratio',
        total: '13.33%',
        mtd: '13.67%',
        mom: '2.73%',
      },
    ],
    insights: [],
    isDefault: true,
  },
];

/**
 * Validates that a non-empty URL uses safe http/https (or optional relative ./) schemes.
 * Blocks javascript:, data:, vbscript:, and malformed URLs.
 */
export function isValidSafeUrl(rawUrl, allowRelative = false) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;

  if (allowRelative && (trimmed.startsWith('./') || trimmed.startsWith('assets/'))) {
    return !/[\s<>'"]/.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Normalizes a stored user project record and verifies required shape.
 */
function sanitizeStoredProject(item) {
  if (!item || typeof item !== 'object') return null;
  const id = typeof item.id === 'string' ? item.id.trim() : '';
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const primaryCategory =
    typeof item.primaryCategory === 'string'
      ? item.primaryCategory.trim()
      : typeof item.category === 'string'
        ? item.category.trim()
        : '';
  const description =
    typeof item.description === 'string' ? item.description.trim() : '';

  if (!id || !title || !description || !FORM_CATEGORIES.includes(primaryCategory)) {
    return null;
  }

  const previewImageUrl =
    typeof item.previewImageUrl === 'string' &&
    isValidSafeUrl(item.previewImageUrl, true)
      ? item.previewImageUrl.trim()
      : '';
  const githubUrl =
    typeof item.githubUrl === 'string' && isValidSafeUrl(item.githubUrl, false)
      ? item.githubUrl.trim()
      : '';
  const liveDemoUrl =
    typeof item.liveDemoUrl === 'string' && isValidSafeUrl(item.liveDemoUrl, false)
      ? item.liveDemoUrl.trim()
      : '';

  return {
    id,
    title,
    primaryCategory,
    filterCategories: [primaryCategory],
    categoryLabel:
      typeof item.categoryLabel === 'string' && item.categoryLabel.trim()
        ? item.categoryLabel.trim()
        : `${primaryCategory} · Portfolio Project`,
    description,
    previewImageUrl,
    fallbackImageUrl: '',
    previewLabel: liveDemoUrl
      ? 'Live Preview'
      : previewImageUrl
        ? 'View Project Preview'
        : 'Preview Not Available',
    previewAlt: `${title} preview image`,
    githubUrl,
    liveDemoUrl,
    kpiLayout: 'none',
    kpis: Array.isArray(item.kpis) ? item.kpis : [],
    insights: Array.isArray(item.insights) ? item.insights : [],
    isDefault: false,
  };
}

/**
 * Merges original default projects with stored user-added projects without duplicating IDs.
 */
export function mergeProjects(defaultProjects, storedProjects) {
  const merged = defaultProjects.map((project) => ({ ...project, isDefault: true }));
  const seenIds = new Set(merged.map((project) => project.id));

  if (!Array.isArray(storedProjects)) {
    return merged;
  }

  for (const raw of storedProjects) {
    const clean = sanitizeStoredProject(raw);
    if (clean && !seenIds.has(clean.id)) {
      seenIds.add(clean.id);
      merged.push(clean);
    }
  }

  return merged;
}

/**
 * Filters projects by category without mutating the source array.
 */
export function filterProjects(projects, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All') {
    return [...projects];
  }
  return projects.filter((project) => {
    if (project.primaryCategory === selectedCategory) return true;
    return (
      Array.isArray(project.filterCategories) &&
      project.filterCategories.includes(selectedCategory)
    );
  });
}

/**
 * Returns a map of category name -> matching project count.
 */
export function countProjectsByCategory(projects) {
  const counts = {};
  for (const category of FILTER_CATEGORIES) {
    counts[category] = filterProjects(projects, category).length;
  }
  return counts;
}

/**
 * Validates fields for the "+ Add New Project" modal form.
 */
export function validateProjectForm(input) {
  const errors = {};
  const title = (input.title || '').trim();
  const category = (input.category || '').trim();
  const description = (input.description || '').trim();
  const previewImageUrl = (input.previewImageUrl || '').trim();
  const githubUrl = (input.githubUrl || '').trim();
  const liveDemoUrl = (input.liveDemoUrl || '').trim();

  if (!title) {
    errors.title = 'Please enter a project title.';
  } else if (title.length < 3) {
    errors.title = 'Project title must be at least 3 characters.';
  }

  if (!FORM_CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!description) {
    errors.description = 'Please enter a project description.';
  } else if (description.length < 15) {
    errors.description = 'Please provide a brief description (at least 15 characters).';
  }

  if (previewImageUrl && !isValidSafeUrl(previewImageUrl, true)) {
    errors.previewImageUrl =
      'Enter a valid http(s) URL or relative ./assets/... path.';
  }

  if (githubUrl && !isValidSafeUrl(githubUrl, false)) {
    errors.githubUrl = 'Enter a valid GitHub repository URL starting with https://.';
  }

  if (liveDemoUrl && !isValidSafeUrl(liveDemoUrl, false)) {
    errors.liveDemoUrl = 'Enter a valid live demo URL starting with https://.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      title,
      category,
      description,
      previewImageUrl,
      githubUrl,
      liveDemoUrl,
    },
  };
}

/**
 * Generates a unique project ID and normalized project record.
 */
export function createProjectRecord(cleanedInput, now = Date.now(), randomSuffix = '') {
  const slug = cleanedInput.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const suffix =
    randomSuffix || Math.random().toString(36).slice(2, 7);
  const id = `custom-${slug || 'project'}-${now}-${suffix}`;

  return {
    id,
    title: cleanedInput.title,
    primaryCategory: cleanedInput.category,
    filterCategories: [cleanedInput.category],
    categoryLabel: `${cleanedInput.category} · Portfolio Project`,
    description: cleanedInput.description,
    previewImageUrl: cleanedInput.previewImageUrl,
    fallbackImageUrl: '',
    previewLabel: cleanedInput.liveDemoUrl
      ? 'Live Preview'
      : cleanedInput.previewImageUrl
        ? 'View Project Preview'
        : 'Preview Not Available',
    previewAlt: `${cleanedInput.title} preview`,
    githubUrl: cleanedInput.githubUrl,
    liveDemoUrl: cleanedInput.liveDemoUrl,
    kpiLayout: 'none',
    kpis: [],
    insights: [],
    isDefault: false,
  };
}

/**
 * Deletes a user-added project while protecting default projects from deletion.
 */
export function removeUserProject(projects, projectId) {
  const target = projects.find((project) => project.id === projectId);
  if (!target || target.isDefault) {
    return { removed: false, projects: [...projects] };
  }
  return {
    removed: true,
    projects: projects.filter((project) => project.id !== projectId),
  };
}

/**
 * Extracts only user-added projects for localStorage persistence.
 */
export function extractCustomProjects(projects) {
  return projects.filter((project) => !project.isDefault);
}

/**
 * Builds the downloadable JSON payload containing all original and user-added projects.
 */
export function buildExportPayload(projects) {
  const exported = projects.map((project) => ({
    id: project.id,
    title: project.title,
    category: project.primaryCategory,
    categories: project.filterCategories,
    categoryLabel: project.categoryLabel,
    description: project.description,
    previewImageUrl: project.previewImageUrl || null,
    githubUrl: project.githubUrl || null,
    liveDemoUrl: project.liveDemoUrl || null,
    kpis: project.kpis && project.kpis.length > 0 ? project.kpis : undefined,
    insights:
      project.insights && project.insights.length > 0
        ? project.insights
        : undefined,
    isDefault: Boolean(project.isDefault),
  }));

  return JSON.stringify(
    {
      portfolioOwner: 'Aditya Sharma',
      exportedAt: new Date().toISOString(),
      totalProjects: exported.length,
      projects: exported,
    },
    null,
    2
  );
}

/**
 * Validates the Contact Me form fields and honeypot field.
 */
export function validateContactForm(input) {
  const errors = {};
  const fullName = (input.fullName || '').trim();
  const email = (input.email || '').trim();
  const phoneOrSubject = (input.phoneOrSubject || '').trim();
  const message = (input.message || '').trim();
  const honeypot = (input.honeypot || '').trim();

  if (honeypot) {
    return { valid: false, isSpam: true, errors: {} };
  }

  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!phoneOrSubject) {
    errors.phoneOrSubject = 'Please enter your phone number or subject.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length < 10) {
    errors.message = 'Message should be at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    isSpam: false,
    errors,
    cleaned: {
      fullName,
      email,
      phoneOrSubject,
      message,
    },
  };
}
