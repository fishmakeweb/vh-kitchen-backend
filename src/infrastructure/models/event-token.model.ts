import * as mongoose from 'mongoose';

export const EventTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  eventName: { type: String, required: true },
  payloadHash: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'PROCESSED', 'FAILED'], default: 'PENDING' },
  createdAt: { type: Date, default: Date.now },
  processedAt: { type: Date },
});

export interface EventTokenDocument extends mongoose.Document {
  token: string;
  eventName: string;
  payloadHash: string;
  status: string;
  createdAt: Date;
  processedAt?: Date;
}
