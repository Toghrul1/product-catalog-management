import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

/**
 * User document interface.
 */
export interface IUser {
  _id: Types.ObjectId;
  email: string;
  password: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User document type for Mongoose.
 */
export type UserDocument = IUser & Document;

/**
 * RefreshToken document interface.
 * Stores hashed refresh tokens for rotation and revocation.
 */
export interface IRefreshToken {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  tokenHash: string;
  jti: string;
  expiresAt: Date;
  isRevoked: boolean;
  replacedByJti?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type RefreshTokenDocument = IRefreshToken & Document;

// ── User Schema ──────────────────────────────────────────────

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
      maxlength: [254, 'Email must not exceed 254 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Never included in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['admin', 'user'],
        message: 'Role must be either admin or user',
      },
      default: 'user',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret['password'];
        delete ret['__v'];
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret['password'];
        delete ret['__v'];
        return ret;
      },
    },
  }
);

// Index for fast email lookups
userSchema.index({ email: 1 }, { unique: true });

// ── Refresh Token Schema ─────────────────────────────────────

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
    },
    jti: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index — auto-delete expired tokens
    },
    isRevoked: {
      type: Boolean,
      default: false,
    },
    replacedByJti: {
      type: String,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient token lookups
refreshTokenSchema.index({ userId: 1, isRevoked: 1 });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);

export const RefreshToken: Model<IRefreshToken> = mongoose.model<IRefreshToken>(
  'RefreshToken',
  refreshTokenSchema
);
