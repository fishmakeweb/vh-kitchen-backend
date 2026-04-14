import * as mongoose from 'mongoose';
import { faker } from '@faker-js/faker';

export const ProfileSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  authId: { type: String, required: true, unique: true },
  name: String,
  lastname: String,
  age: Number,
  preferences: { type: [String], default: [] },
  addresses: [{
    label: String,
    details: String,
    isDefault: { type: Boolean, default: false }
  }],
  deletedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

export interface Address {
  label: string;
  details: string;
  isDefault: boolean;
}

export interface Profile extends mongoose.Document {
  readonly id: string;
  readonly authId: string;
  readonly name: string;
  readonly lastname?: string;
  readonly age?: number;
  readonly preferences?: string[];
  readonly addresses?: Address[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt?: Date | null;
}

export class ProfileModel {
  constructor(profile: ProfileModel | any) {
    this.id = faker.string.uuid();
    this.authId = profile.authId;
    this.name = profile.name;
    this.lastname = profile.lastname;
    this.age = profile.age;
    this.preferences = profile.preferences || [];
    this.addresses = profile.addresses || [];
    this.deletedAt = null;
  }

  id?: string;
  authId: string;
  name: string;
  lastname?: string;
  age?: number;
  preferences?: string[];
  addresses?: Address[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;

  save(): ProfileModel {
    return this;
  }
}
