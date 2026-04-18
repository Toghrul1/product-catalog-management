import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { FastifyInstance } from 'fastify';
import { User, RefreshToken } from './user.model.js';
import {
  registerBodySchema,
  loginBodySchema,
  type RegisterBody,
  type LoginBody,
} from './auth.zod.js';
import { config } from '../../config/index.js';
import { createLogger } from '../../shared/utils/logger.js';
import {
  ConflictError,
  UnauthorizedError,
  BadRequestError,
  ForbiddenError,
} from '../../shared/errors/AppError.js';
import { ErrorCode } from '../../shared/errors/errorCodes.js';
import { sanitizeObject } from '../../shared/utils/sanitize.js';
import type { JwtPayload } from '../../shared/types/fastify.d.js';

const logger = createLogger('auth.service');

/** Token pair returned after login/register/refresh */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  tokenType: 'Bearer';
}

/** User response shape (without password) */
export interface SafeUser {
  _id: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Auth response combining user and tokens */
export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  tokenType: 'Bearer';
}

/**
 * Hashes a password using bcrypt with configured cost factor.
 */
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, config.bcrypt.rounds);
}

/**
 * Compares a plain password against a bcrypt hash.
 */
async function comparePassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

/**
 * Hashes a refresh token using SHA-256 for secure storage.
 */
function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Generates a JWT access token.
 */
function generateAccessToken(
  fastify: FastifyInstance,
  userId: string,
  role: 'admin' | 'user',
  jti: string
): string {
  return fastify.jwt.sign(
    {
      sub: userId,
      role,
      jti,
    },
    { expiresIn: config.jwt.accessExpiry }
  );
}

/**
 * Generates a random refresh token string.
 */
function generateRefreshTokenString(): string {
  return crypto.randomBytes(64).toString('hex');
}

/**
 * Generates a unique JWT ID.
 */
function generateJti(): string {
  return crypto.randomUUID();
}

/**
 * Calculates refresh token expiry date from config string.
 */
function calculateRefreshExpiry(): Date {
  const expiry = config.jwt.refreshExpiry;
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) {
    // Default to 7 days if parsing fails
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  const value = parseInt(match[1] as string, 10);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return new Date(Date.now() + value * (multipliers[unit as string] ?? 24 * 60 * 60 * 1000));
}

/**
 * Creates a token pair (access + refresh) and stores the refresh token hash in DB.
 */
async function createTokenPair(
  fastify: FastifyInstance,
  userId: string,
  role: 'admin' | 'user'
): Promise<TokenPair> {
  const jti = generateJti();
  const accessToken = generateAccessToken(fastify, userId, role, jti);
  const refreshTokenString = generateRefreshTokenString();
  const refreshTokenHash = hashToken(refreshTokenString);

  // Store hashed refresh token in DB
  await RefreshToken.create({
    userId,
    tokenHash: refreshTokenHash,
    jti,
    expiresAt: calculateRefreshExpiry(),
    isRevoked: false,
  });

  logger.debug({ userId, jti }, 'Token pair created');

  return {
    accessToken,
    refreshToken: refreshTokenString,
    expiresIn: config.jwt.accessExpiry,
    tokenType: 'Bearer' as const,
  };
}

// ══════════════════════════════════════════════════════════════
// PUBLIC SERVICE FUNCTIONS
// ══════════════════════════════════════════════════════════════

/**
 * Registers a new user account.
 *
 * 1. Validates input with Zod
 * 2. Checks for duplicate email
 * 3. Hashes password
 * 4. Creates user document
 * 5. Generates and returns token pair
 *
 * @throws ConflictError if email already exists
 * @throws BadRequestError if validation fails
 */
export async function registerUser(
  fastify: FastifyInstance,
  rawBody: unknown
): Promise<AuthResponse> {
  // Sanitize and validate with Zod
  const sanitized = sanitizeObject(rawBody);
  const parseResult = registerBodySchema.safeParse(sanitized);

  if (!parseResult.success) {
    const details = parseResult.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new BadRequestError('Validation failed', details, ErrorCode.VALIDATION_ERROR);
  }

  const body: RegisterBody = parseResult.data;

  // Check for existing user
  const existingUser = await User.findOne({ email: body.email }).lean();
  if (existingUser) {
    throw new ConflictError(
      'An account with this email already exists',
      ErrorCode.EMAIL_ALREADY_REGISTERED
    );
  }

  // Hash password and create user
  const hashedPassword = await hashPassword(body.password);
  const user = await User.create({
    email: body.email,
    password: hashedPassword,
    role: body.role,
    isActive: true,
  });

  logger.info({ userId: user._id.toString(), email: user.email }, 'User registered');

  // Generate tokens
  const tokens = await createTokenPair(
    fastify,
    user._id.toString(),
    user.role
  );

  return {
    user: {
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    ...tokens,
  };
}

/**
 * Authenticates a user with email + password.
 *
 * Always returns generic "Invalid credentials" error to prevent
 * user enumeration attacks.
 *
 * @throws UnauthorizedError if credentials are invalid
 * @throws ForbiddenError if account is disabled
 */
export async function loginUser(
  fastify: FastifyInstance,
  rawBody: unknown
): Promise<AuthResponse> {
  const sanitized = sanitizeObject(rawBody);
  const parseResult = loginBodySchema.safeParse(sanitized);

  if (!parseResult.success) {
    const details = parseResult.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new BadRequestError('Validation failed', details, ErrorCode.VALIDATION_ERROR);
  }

  const body: LoginBody = parseResult.data;

  // Find user with password field included
  const user = await User.findOne({ email: body.email }).select('+password');

  if (!user) {
    // Generic message to prevent user enumeration
    throw new UnauthorizedError('Invalid credentials', ErrorCode.INVALID_CREDENTIALS);
  }

  // Check if account is active
  if (!user.isActive) {
    throw new ForbiddenError(
      'Your account has been deactivated',
      ErrorCode.ACCOUNT_DISABLED
    );
  }

  // Verify password
  const isPasswordValid = await comparePassword(body.password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid credentials', ErrorCode.INVALID_CREDENTIALS);
  }

  logger.info({ userId: user._id.toString() }, 'User logged in');

  // Generate tokens
  const tokens = await createTokenPair(
    fastify,
    user._id.toString(),
    user.role
  );

  return {
    user: {
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    ...tokens,
  };
}

/**
 * Refreshes an access token using a valid refresh token.
 *
 * Implements refresh token rotation:
 * 1. Validate the refresh token
 * 2. Check if it's been used before (replay attack detection)
 * 3. Invalidate old token
 * 4. Issue new token pair
 *
 * If a previously-used token is presented (replay attack),
 * ALL of the user's refresh tokens are revoked as a safety measure.
 *
 * @throws UnauthorizedError if refresh token is invalid or expired
 */
export async function refreshTokens(
  fastify: FastifyInstance,
  rawRefreshToken: string
): Promise<TokenPair> {
  if (!rawRefreshToken) {
    throw new UnauthorizedError(
      'Refresh token is required',
      ErrorCode.REFRESH_TOKEN_REQUIRED
    );
  }

  const tokenHash = hashToken(rawRefreshToken);

  // Find the stored token by hash
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken) {
    throw new UnauthorizedError(
      'Invalid refresh token',
      ErrorCode.REFRESH_TOKEN_INVALID
    );
  }

  // Check if token has been revoked (potential replay attack)
  if (storedToken.isRevoked) {
    logger.warn(
      { userId: storedToken.userId.toString(), jti: storedToken.jti },
      'Refresh token reuse detected — revoking all user tokens'
    );

    // Revoke ALL tokens for this user (security measure)
    await RefreshToken.updateMany(
      { userId: storedToken.userId },
      { isRevoked: true }
    );

    throw new UnauthorizedError(
      'Refresh token has been revoked. Please log in again.',
      ErrorCode.REFRESH_TOKEN_REUSE_DETECTED
    );
  }

  // Check expiration
  if (storedToken.expiresAt < new Date()) {
    await RefreshToken.updateOne(
      { _id: storedToken._id },
      { isRevoked: true }
    );

    throw new UnauthorizedError(
      'Refresh token has expired',
      ErrorCode.TOKEN_EXPIRED
    );
  }

  // Verify user exists and is active
  const user = await User.findById(storedToken.userId);
  if (!user || !user.isActive) {
    await RefreshToken.updateOne(
      { _id: storedToken._id },
      { isRevoked: true }
    );

    throw new UnauthorizedError(
      'User account not found or deactivated',
      ErrorCode.ACCOUNT_DISABLED
    );
  }

  // ── Rotate token ────────────────────────────────────────
  // Issue new token pair
  const newTokens = await createTokenPair(
    fastify,
    user._id.toString(),
    user.role
  );

  // Mark old token as revoked, linking to new JTI for audit trail
  // Retrieve the new JTI from the latest token created
  const latestToken = await RefreshToken.findOne({
    userId: user._id,
    isRevoked: false,
  }).sort({ createdAt: -1 });

  await RefreshToken.updateOne(
    { _id: storedToken._id },
    {
      isRevoked: true,
      replacedByJti: latestToken?.jti,
    }
  );

  logger.debug(
    { userId: user._id.toString() },
    'Refresh token rotated'
  );

  return newTokens;
}

/**
 * Logs out a user by revoking their refresh token.
 *
 * @throws UnauthorizedError if refresh token is invalid
 */
export async function logoutUser(
  rawRefreshToken: string,
  _userPayload: JwtPayload
): Promise<void> {
  if (!rawRefreshToken) {
    throw new BadRequestError(
      'Refresh token is required',
      [{ field: 'refreshToken', message: 'Refresh token is required' }],
      ErrorCode.REFRESH_TOKEN_REQUIRED
    );
  }

  const tokenHash = hashToken(rawRefreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken) {
    // Silently succeed — don't reveal token existence
    logger.debug('Logout attempt with unknown refresh token');
    return;
  }

  await RefreshToken.updateOne(
    { _id: storedToken._id },
    { isRevoked: true }
  );

  logger.info(
    { userId: storedToken.userId.toString(), jti: storedToken.jti },
    'User logged out, refresh token revoked'
  );
}
