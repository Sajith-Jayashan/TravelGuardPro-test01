import { type TravelRecord, type InsertTravelRecord, type User, type InsertUser } from "@shared/schema";
import mongoose, { Schema, Document } from "mongoose";
import { randomUUID } from "crypto";
import * as dotenv from 'dotenv';
dotenv.config();

export interface IStorage {
  saveTravelRecord(userId: string, record: InsertTravelRecord): Promise<TravelRecord>;
  getTravelRecord(userId: string, countryName: string): Promise<TravelRecord | undefined>;
  getAllTravelRecords(userId: string): Promise<TravelRecord[]>;
  clearAllTravelRecords(userId: string): Promise<void>;

  // User methods
  createUser(user: InsertUser): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getDatabaseDump(): Promise<{ users: User[], records: TravelRecord[] }>;
}

// Mongoose Schemas
const TravelRecordSchema = new Schema({
  userId: { type: String, required: true, index: true }, // Added userId with index
  countryName: { type: String, required: true },
  data: { type: Schema.Types.Mixed, required: true },
  searchTimestamp: { type: Date, default: Date.now },
});

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  displayName: { type: String, required: true },
});

// Mongoose Models
const TravelRecordModel = mongoose.model<TravelRecord & Document>('TravelRecord', TravelRecordSchema);
const UserModel = mongoose.model<User & Document>('User', UserSchema);

export class MongoStorage implements IStorage {
  // Travel Record Methods
  async saveTravelRecord(userId: string, insertRecord: InsertTravelRecord): Promise<TravelRecord> {
    const record = new TravelRecordModel({ ...insertRecord, userId });
    await record.save();
    const result = record.toObject() as any;
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result as TravelRecord;
  }

  async getTravelRecord(userId: string, countryName: string): Promise<TravelRecord | undefined> {
    const record = await TravelRecordModel.findOne({
      userId,
      countryName: { $regex: new RegExp(`^${countryName}$`, 'i') }
    });

    if (!record) return undefined;

    const result = record.toObject() as any;
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result as TravelRecord;
  }

  async getAllTravelRecords(userId: string): Promise<TravelRecord[]> {
    const records = await TravelRecordModel.find({ userId }).sort({ searchTimestamp: -1 });
    return records.map(record => {
      const result = record.toObject() as any;
      result.id = result._id.toString();
      delete result._id;
      delete result.__v;
      return result as TravelRecord;
    });
  }

  async clearAllTravelRecords(userId: string): Promise<void> {
    await TravelRecordModel.deleteMany({ userId });
  }

  // User Methods
  async createUser(insertUser: InsertUser): Promise<User> {
    const user = new UserModel(insertUser);
    await user.save();
    const result = user.toObject() as any;
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result as User;
  }

  async getUser(id: string): Promise<User | undefined> {
    if (!mongoose.Types.ObjectId.isValid(id)) return undefined;
    const user = await UserModel.findById(id);
    if (!user) return undefined;
    const result = user.toObject() as any;
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await UserModel.findOne({ username });
    if (!user) return undefined;
    const result = user.toObject() as any;
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result as User;
  }

  // Debug Method
  async getDatabaseDump(): Promise<{ users: User[], records: TravelRecord[] }> {
    const users = await UserModel.find();
    const records = await TravelRecordModel.find();
    return {
      users: users.map(u => {
        const r = u.toObject() as any;
        r.id = r._id.toString();
        delete r._id;
        delete r.__v;
        return r as User;
      }),
      records: records.map(r => {
        const res = r.toObject() as any;
        res.id = res._id.toString();
        delete res._id;
        delete res.__v;
        return res as TravelRecord;
      })
    };
  }
}

export const storage = new MongoStorage();
