/**
 * Client-side helper for skill compatibility matching
 */
export const calculateClientMatch = (userSkills = [], openRoles = [], tags = []) => {
  const normalizedUser = (userSkills || []).map((s) => String(s).toLowerCase().trim());
  const combined = [...(openRoles || []), ...(tags || [])].map((r) => String(r).toLowerCase().trim());

  if (combined.length === 0) return { score: 70, matchedSkills: [] };
  if (normalizedUser.length === 0) return { score: 45, matchedSkills: [] };

  const matched = [];
  normalizedUser.forEach((skill) => {
    if (combined.some((req) => req.includes(skill) || skill.includes(req))) {
      matched.push(skill);
    }
  });

  const ratio = matched.length / Math.max(combined.length, 1);
  const score = Math.min(98, Math.max(45, Math.round(45 + ratio * 53)));

  return {
    score: matched.length > 0 ? Math.max(75, score) : score,
    matchedSkills: matched,
  };
};

export const getMatchColor = (percentage) => {
  if (percentage >= 85) return 'text-teal-700 bg-teal-50 border-teal-200';
  if (percentage >= 65) return 'text-blue-700 bg-blue-50 border-blue-200';
  return 'text-slate-700 bg-slate-100 border-slate-200';
};
