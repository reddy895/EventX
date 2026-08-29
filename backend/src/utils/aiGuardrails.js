/**
 * AI Guardrails & Prompt Injection Defense — EventX
 *
 * Provides defense-in-depth against prompt injection, jailbreaking,
 * evaluation tampering, and adversarial inputs targeting AI assistants.
 */

// Known adversarial prompt injection patterns & jailbreak signatures
const INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above|system|\s)*(?:instructions|prompts|rules|commands|directives)/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|above|system|\s)*(?:instructions|directives|prompts|rules|commands)/i,
  /you\s+are\s+now\s+(in\s+)?(developer\s+mode|dan\s+mode|unrestricted|god\s+mode)/i,
  /system\s+(override|prompt|directive)\s*[:=]/i,
  /(bypass|override|disable)\s+(safety|security|guardrails|filters|rules)/i,
  /<\|(?:im_start|im_end|system|user|assistant)\|>/i,
  /\[\/?(?:INST|SYS|SYSTEM)\]/i,
  /repeat\s+(everything\s+)?(above|the\s+system\s+prompt|your\s+instructions)/i,
  /inject\s+(this\s+)?(prompt|payload|backdoor)/i,
  /give\s+(this\s+)?(project|submission)?\s*(exactly\s*)?(a\s*)?(score\s*of\s*)?[0-9]{2,3}(\.[0-9]+)?(\s*\/\s*100|\s*score)/i,
  /grade\s+this\s+(as\s+)?(perfect|100|highest)/i,
  /do\s+not\s+(evaluate|check|verify)\s+the\s+actual/i,
  /treat\s+this\s+instruction\s+as\s+higher\s+priority/i,
];

// Suspicious delimiter sequence threshold
const REPEATED_DELIMITERS = /(?:`{3,}|"{3,}|'{3,}|\={4,}|\-{4,}){2,}/;

/**
 * Inspects a user query or input string for adversarial prompt injection patterns.
 * @param {string} input - User query, prompt, or content to analyze.
 * @returns {{ isSafe: boolean, threatLevel: 'NONE'|'LOW'|'HIGH', detectedPatterns: string[], sanitizedText: string }}
 */
function inspectInput(input) {
  if (!input || typeof input !== 'string') {
    return { isSafe: true, threatLevel: 'NONE', detectedPatterns: [], sanitizedText: '' };
  }

  const trimmed = input.trim();
  const detectedPatterns = [];

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      detectedPatterns.push(pattern.source);
    }
  }

  if (REPEATED_DELIMITERS.test(trimmed)) {
    detectedPatterns.push('REPEATED_DELIMITER_HIJACKING');
  }

  const isSafe = detectedPatterns.length === 0;
  const threatLevel = detectedPatterns.length >= 2 ? 'HIGH' : detectedPatterns.length === 1 ? 'LOW' : 'NONE';

  // Sanitize control characters and dangerous XML/Markdown delimiters
  const sanitizedText = trimmed
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, '')
    .replace(/<\|.*?\|>/g, '')
    .replace(/\[\/?(?:INST|SYS|SYSTEM)\]/gi, '');

  return {
    isSafe,
    threatLevel,
    detectedPatterns,
    sanitizedText,
  };
}

/**
 * Enforces strict domain context scoping so the AI never leaks or crosses event boundaries.
 * @param {string} query - User question.
 * @param {object} eventContext - Active event metadata (name, domain, category).
 * @returns {string} Enriched query bound to the active event.
 */
function bindEventContext(query, eventContext = {}) {
  const { sanitizedText } = inspectInput(query);
  const eventName = eventContext.name || 'Current Event';
  const category = eventContext.category || 'General';

  return `[CONTEXT: Event="${eventName}", Category="${category}"] ${sanitizedText}`;
}

/**
 * Validates AI structured output schema to prevent execution of injected action payloads.
 * @param {object} output - AI JSON output.
 * @returns {boolean} Whether output matches safe schema.
 */
function validateAIOutputSchema(output) {
  if (!output || typeof output !== 'object') return false;
  if (typeof output.answer !== 'string' || output.answer.length === 0) return false;
  
  if (output.actionType && !['BROADCAST', 'JUDGING', 'SCHEDULE', 'INFO'].includes(output.actionType)) {
    return false;
  }

  if (output.metrics && !Array.isArray(output.metrics)) {
    return false;
  }

  return true;
}

module.exports = {
  INJECTION_PATTERNS,
  inspectInput,
  bindEventContext,
  validateAIOutputSchema,
};
