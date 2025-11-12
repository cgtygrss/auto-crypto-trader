import { Request, Response, NextFunction } from 'express';

type Part = 'body' | 'query' | 'params';

interface Rule {
  method: string;
  pattern: string;
  allow?: Partial<Record<Part, string[]>>;
}

interface ValidationError {
  invalid: string[];
  allowed: string[];
}

// Centralized allow-lists for all endpoints
const RULES: Rule[] = [
  // Auth routes
  { method: 'POST', pattern: '/api/auth/register', allow: { body: ['email', 'password', 'name'] } },
  { method: 'POST', pattern: '/api/auth/login', allow: { body: ['email', 'password'] } },
  { method: 'POST', pattern: '/api/auth/token/refresh', allow: { body: ['refreshToken'] } },
  { method: 'POST', pattern: '/api/auth/logout/:userId', allow: { params: ['userId'], body: [] } },
  { method: 'POST', pattern: '/api/auth/logout', allow: { body: [] } },
  
  // User profile routes
  { method: 'GET', pattern: '/api/users/me', allow: { body: [], query: [] } },
  { method: 'PATCH', pattern: '/api/users/me', allow: { body: ['name', 'email', 'currentPassword', 'newPassword'] } },
  
  // User management routes (Admin)
  { method: 'GET', pattern: '/api/users/stats', allow: { body: [], query: [] } },
  { method: 'GET', pattern: '/api/users/search', allow: { body: [], query: ['q', 'limit'] } },
  { method: 'GET', pattern: '/api/users', allow: { body: [], query: ['page', 'limit', 'role', 'isActive', 'isEmailVerified', 'search', 'sortBy', 'order'] } },
  { method: 'POST', pattern: '/api/users', allow: { body: ['email', 'password', 'name', 'role'] } },
  { method: 'GET', pattern: '/api/users/:id', allow: { params: ['id'], body: [], query: [] } },
  { method: 'PUT', pattern: '/api/users/:id', allow: { params: ['id'], body: ['name', 'email', 'role', 'isActive', 'isEmailVerified'] } },
  { method: 'PATCH', pattern: '/api/users/:id/status', allow: { params: ['id'], body: ['isActive'] } },
  { method: 'PATCH', pattern: '/api/users/:id/role', allow: { params: ['id'], body: ['role'] } },
  { method: 'DELETE', pattern: '/api/users/:id', allow: { params: ['id'], body: [], query: [] } },
];

const STRICT_DEFAULT = true; // reject unknown fields for routes not listed

/**
 * Convert Express pattern to regex, handling :param placeholders
 */
function patternToRegex(pattern: string): RegExp {
  const regexPattern = pattern
    .split('/')
    .map(segment => {
      if (!segment) return '';
      if (segment.startsWith(':')) return '[^/]+';
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return new RegExp(`^${regexPattern}/?$`);
}

/**
 * Extract parameter names from Express pattern
 */
function extractParamNames(pattern: string): string[] {
  const matches = pattern.match(/:([A-Za-z0-9_]+)/g);
  return matches ? matches.map(match => match.slice(1)) : [];
}

/**
 * Find matching rule for the request
 */
function findRule(method: string, path: string): Rule | null {
  const normalizedPath = path.split('?')[0].replace(/\/$/, '') || '/';
  
  for (const rule of RULES) {
    if (rule.method.toUpperCase() === method.toUpperCase()) {
      const regex = patternToRegex(rule.pattern);
      if (regex.test(normalizedPath)) {
        return rule;
      }
    }
  }
  return null;
}

/**
 * Check if value is a plain object
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validate that object only contains allowed keys
 */
function validateKeys(
  data: unknown,
  allowedKeys: string[]
): ValidationError | null {
  if (!isPlainObject(data)) {
    return null;
  }

  const allowedSet = new Set(allowedKeys);
  const actualKeys = Object.keys(data);
  const invalidKeys = actualKeys.filter(key => !allowedSet.has(key));

  if (invalidKeys.length > 0) {
    return {
      invalid: invalidKeys,
      allowed: allowedKeys
    };
  }

  return null;
}

/**
 * Global validation middleware
 */
export function validationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const fullPath = `${req.baseUrl || ''}${req.path || ''}`;
  const rule = findRule(req.method, fullPath);

  // No rule found - apply strict default if enabled
  if (!rule) {
    if (!STRICT_DEFAULT) {
      return next();
    }

    // Reject any body or query fields when no rule is defined
    const bodyError = validateKeys(req.body, []);
    if (bodyError) {
      res.status(400).json({
        error: 'ValidationError',
        message: 'Unexpected fields in body. No validation rule defined for this endpoint.',
        path: `${req.method} ${fullPath}`,
        invalid: bodyError.invalid,
        allowed: bodyError.allowed
      });
      return;
    }

    const queryError = validateKeys(req.query, []);
    if (queryError) {
      res.status(400).json({
        error: 'ValidationError',
        message: 'Unexpected fields in query. No validation rule defined for this endpoint.',
        path: `${req.method} ${fullPath}`,
        invalid: queryError.invalid,
        allowed: queryError.allowed
      });
      return;
    }

    return next();
  }

  // Rule found - validate each part
  const allowedParams = rule.allow?.params ?? extractParamNames(rule.pattern);

  const validations: Array<{
    part: Part;
    data: unknown;
    allowed: string[] | undefined;
  }> = [
    { part: 'params', data: req.params, allowed: allowedParams },
    { part: 'query', data: req.query, allowed: rule.allow?.query },
    { part: 'body', data: req.body, allowed: rule.allow?.body },
  ];

  for (const { part, data, allowed } of validations) {
    // Skip if no allow-list is defined for this part
    if (allowed === undefined) continue;

    const error = validateKeys(data, allowed);
    if (error) {
      res.status(400).json({
        error: 'ValidationError',
        message: `Unexpected fields in ${part}`,
        path: `${req.method} ${fullPath}`,
        invalid: error.invalid,
        allowed: error.allowed
      });
      return;
    }
  }

  next();
}