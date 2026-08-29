/**
 * Smart Skill-Based Team Matching Algorithm
 * Calculates compatibility score between a user profile and a team's requirements.
 */

// Normalizes a list of strings into lowercase tokens
const normalizeTokens = (items) => {
  if (!items) return [];
  if (Array.isArray(items)) {
    return items.map((i) => String(i).toLowerCase().trim());
  }
  try {
    const parsed = JSON.parse(items);
    if (Array.isArray(parsed)) {
      return parsed.map((i) => String(i).toLowerCase().trim());
    }
  } catch (e) {
    // If comma separated string
    return String(items)
      .split(',')
      .map((i) => i.toLowerCase().trim())
      .filter(Boolean);
  }
  return [];
};

// Common skill synonym mappings
const skillMap = {
  react: ['frontend', 'web', 'javascript', 'typescript', 'ui', 'next.js'],
  'node.js': ['backend', 'api', 'express', 'server', 'javascript', 'typescript'],
  python: ['backend', 'ai', 'ml', 'machine learning', 'data science', 'fastapi', 'pytorch'],
  pytorch: ['ai', 'ml', 'machine learning', 'deep learning', 'computer vision', 'nlp', 'python'],
  solidity: ['web3', 'smart contracts', 'blockchain', 'ethereum', 'defi', 'rust'],
  figma: ['ui/ux', 'design', 'ui', 'ux', 'product design', 'prototyping'],
  docker: ['devops', 'kubernetes', 'cloud', 'aws', 'infrastructure', 'ci/cd'],
  go: ['backend', 'distributed systems', 'microservices', 'devops'],
};

/**
 * Calculates a match score (0 to 100%) between user skills and team requirements
 */
const calculateMatchPercentage = (userSkills, teamOpenRoles, teamTags, currentTeamMembersCount, maxMembers = 4) => {
  const userSkillList = normalizeTokens(userSkills);
  const openRolesList = normalizeTokens(teamOpenRoles);
  const teamTagList = normalizeTokens(teamTags);

  // If team is full, match is 0
  if (currentTeamMembersCount >= maxMembers) {
    return { score: 0, matchedSkills: [], reason: 'Team is full' };
  }

  if (userSkillList.length === 0) {
    return { score: 50, matchedSkills: [], reason: 'Add skills to your profile for tailored matching' };
  }

  let directMatches = 0;
  let semanticMatches = 0;
  const matchedSkills = [];

  const allRequirements = [...new Set([...openRolesList, ...teamTagList])];
  if (allRequirements.length === 0) {
    return { score: 75, matchedSkills: [], reason: 'Open team with general requirements' };
  }

  for (const userSkill of userSkillList) {
    let matched = false;

    // Check direct equality or substring inclusion
    for (const req of allRequirements) {
      if (req.includes(userSkill) || userSkill.includes(req)) {
        directMatches += 1;
        matchedSkills.push(userSkill);
        matched = true;
        break;
      }
    }

    // Check synonym semantic overlap
    if (!matched && skillMap[userSkill]) {
      const synonyms = skillMap[userSkill];
      for (const syn of synonyms) {
        if (allRequirements.some((req) => req.includes(syn) || syn.includes(req))) {
          semanticMatches += 0.6;
          matchedSkills.push(`${userSkill} (related)`);
          matched = true;
          break;
        }
      }
    }
  }

  // Baseline score calculation
  const totalWeight = allRequirements.length;
  const matchValue = (directMatches * 1.0 + semanticMatches * 0.6) / Math.max(totalWeight, 1);

  // Scaled percentage from 40% (base willingness) to 98% (exceptional match)
  let percentage = Math.min(98, Math.max(45, Math.round(40 + matchValue * 58)));

  // If there are direct matches, ensure score is at least 70%
  if (directMatches >= 1) {
    percentage = Math.max(72, percentage);
  }
  if (directMatches >= 2) {
    percentage = Math.max(88, percentage);
  }

  return {
    score: percentage,
    matchedSkills: [...new Set(matchedSkills)],
    reason: directMatches > 0 ? `${directMatches} direct skill requirement match(es)` : 'Complementary stack synergy',
  };
};

module.exports = {
  calculateMatchPercentage,
  normalizeTokens,
};
