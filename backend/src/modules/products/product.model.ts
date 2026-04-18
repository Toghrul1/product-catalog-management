import mongoose, { Schema, type Document, type Types, type Model } from 'mongoose';
import slugify from 'slugify';

export interface IProductAttribute {
  name: string;
  value: string;
}

export interface IProduct {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  categories: Types.ObjectId[];
  attributes: IProductAttribute[];
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductDocument = IProduct & Document;

const attributeSchema = new Schema<IProductAttribute>(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      unique: true,
      trim: true,
      maxlength: [200, 'Product name must not exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      maxlength: [2000, 'Description must not exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      index: true,
    },
    stock: {
      type: Number,
      required: [true, 'Stock count is required'],
      min: [0, 'Stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer',
      },
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        index: true,
      },
    ],
    attributes: {
      type: [attributeSchema],
      default: [],
    },
    images: {
      type: [String],
      validate: {
        validator: function (urls: string[]) {
          return urls.every((url) => /^https?:\/\/.+/.test(url));
        },
        message: 'All images must be valid URLs',
      },
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Search indexes capability for fast full-text search
productSchema.index({ name: 'text', description: 'text', sku: 'text' });

// Compound index for category filtering and sorting by price
productSchema.index({ categories: 1, price: 1, isActive: 1 });

// Auto-generate slug before saving
productSchema.pre('save', async function () {
  if (this.name && (this.isModified('name') || !this.slug)) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

export const Product: Model<IProduct> = mongoose.model<IProduct>('Product', productSchema);
