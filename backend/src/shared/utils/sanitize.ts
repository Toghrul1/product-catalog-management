/**
 * Input sanitization utilities.
 *
 * Provides defense-in-depth against:
 * - XSS attacks (HTML tag stripping)
 * - NoSQL injection (MongoDB operator detection)
 * - Prototype pollution (dangerous key filtering)
 */

/** MongoDB operators that should never appear in user input */
const NOSQL_OPERATORS = new Set([
  '$where',
  '$regex',
  '$gt',
  '$gte',
  '$lt',
  '$lte',
  '$ne',
  '$in',
  '$nin',
  '$or',
  '$and',
  '$not',
  '$nor',
  '$exists',
  '$type',
  '$expr',
  '$jsonSchema',
  '$mod',
  '$text',
  '$all',
  '$elemMatch',
  '$size',
  '$slice',
  '$comment',
  '$rand',
  '$natural',
]);

/** Dangerous prototype-polluting keys */
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** HTML tag regex pattern */
const HTML_TAG_PATTERN = /<[^>]*>/g;

/**
 * Strips all HTML tags from a string.
 * Does not use a DOM parser — simple regex strip suitable for API input.
 *
 * @param input - Raw string input
 * @returns Sanitized string with HTML tags removed
 */
export function stripHtml(input: string): string {
  return input.replace(HTML_TAG_PATTERN, '').trim();
}

/**
 * Checks whether a string contains MongoDB operators.
 *
 * @param value - String to check
 * @returns True if a NoSQL operator pattern is detected
 */
export function containsNoSqlOperator(value: string): boolean {
  for (const op of NOSQL_OPERATORS) {
    if (value.includes(op)) {
      return true;
    }
  }
  return false;
}

/**
 * Recursively sanitizes an object by:
 * 1. Stripping HTML from all string values
 * 2. Detecting and removing keys that are MongoDB operators
 * 3. Removing prototype-pollution keys
 *
 * @param obj - The object to sanitize
 * @returns A new sanitized object (does not mutate input)
 */
export function sanitizeObject<T>(obj: T): T {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === 'string') {
    return stripHtml(obj) as unknown as T;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item: unknown) => sanitizeObject(item)) as unknown as T;
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    // Skip dangerous keys
    if (DANGEROUS_KEYS.has(key)) {
      continue;
    }

    // Skip MongoDB operator keys at root level of user input
    if (key.startsWith('$')) {
      continue;
    }

    sanitized[key] = sanitizeObject(value);
  }

  return sanitized as T;
}

/**
 * Validates that a value does not contain NoSQL injection patterns.
 * Throws if injection is detected; designed for use in validation layers.
 *
 * @param value - Any value to inspect
 * @returns True if safe
 * @throws Never — returns false if unsafe
 */
export function isInputSafe(value: unknown): boolean {
  if (typeof value === 'string') {
    return !containsNoSqlOperator(value);
  }

  if (typeof value === 'object' && value !== null) {
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || NOSQL_OPERATORS.has(key)) {
        return false;
      }
      if (DANGEROUS_KEYS.has(key)) {
        return false;
      }
      if (!isInputSafe(val)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Validates that a URL uses HTTPS and is within maximum length.
 *
 * @param url - URL string to validate
 * @param maxLength - Maximum allowed URL length (default 2048)
 * @returns True if the URL is valid HTTPS
 */
export function isValidHttpsUrl(url: string, maxLength = 2048): boolean {
  if (url.length > maxLength) {
    return false;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
