import { MOCK_ALUMNI } from '../data/mockAlumni';

// Service boundary for alumni data.
// Right now it reads fictional demo data from mockAlumni.js.
// Next week, you can swap these functions to fetch from a backend API or Supabase
// without rewriting the Dashboard, Directory, Profile, or AI screens.

export function getAllAlumni() {
  return [...MOCK_ALUMNI];
}

export function getFeaturedAlumni(limit = 4) {
  return MOCK_ALUMNI.filter((alumnus) => alumnus.isFeatured).slice(0, limit);
}

export function getAlumniById(id) {
  return MOCK_ALUMNI.find((alumnus) => alumnus.id === id) || null;
}

export function getAlumniStats() {
  const totalAlumni = MOCK_ALUMNI.length;
  const availableMentors = MOCK_ALUMNI.filter(
    (alumnus) => alumnus.availableForMentorship
  ).length;
  const industries = new Set(MOCK_ALUMNI.map((alumnus) => alumnus.industry));
  const departments = new Set(MOCK_ALUMNI.map((alumnus) => alumnus.department));

  return {
    totalAlumni,
    availableMentors,
    industryCount: industries.size,
    departmentCount: departments.size,
    isDemoData: true,
  };
}

// Derive unique sorted filter options straight from MOCK_ALUMNI (zero duplication).
export function getAlumniFilterOptions() {
  const industries = Array.from(
    new Set(MOCK_ALUMNI.map((alumnus) => alumnus.industry))
  ).sort();
  const departments = Array.from(
    new Set(MOCK_ALUMNI.map((alumnus) => alumnus.department))
  ).sort();
  const graduationYears = Array.from(
    new Set(MOCK_ALUMNI.map((alumnus) => alumnus.graduationYear))
  ).sort((a, b) => b - a);

  return {
    industries,
    departments,
    graduationYears,
  };
}

// Combine live search and all active filters using strict AND logic:
// an alumnus is included only if they satisfy EVERY active condition.
export function filterAlumni({
  query = '',
  industry = null,
  department = null,
  graduationYear = null,
  onlyAvailable = false,
} = {}) {
  const normalizedQuery = String(query || '').trim().toLowerCase();

  return MOCK_ALUMNI.filter((alumnus) => {
    // 1. Live search across name, job role, company, and skills
    if (normalizedQuery) {
      const searchableParts = [
        alumnus.fullName,
        alumnus.role,
        alumnus.company,
        ...(alumnus.skills || []),
      ];
      const matchesSearch = searchableParts.some((value) =>
        String(value || '').toLowerCase().includes(normalizedQuery)
      );
      if (!matchesSearch) return false;
    }

    // 2. Industry filter
    if (industry && alumnus.industry !== industry) {
      return false;
    }

    // 3. Department filter
    if (department && alumnus.department !== department) {
      return false;
    }

    // 4. Graduation year filter
    if (
      graduationYear !== null &&
      graduationYear !== undefined &&
      alumnus.graduationYear !== Number(graduationYear)
    ) {
      return false;
    }

    // 5. Mentorship availability filter
    if (onlyAvailable && !alumnus.availableForMentorship) {
      return false;
    }

    return true;
  });
}
