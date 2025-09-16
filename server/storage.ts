import { type TravelRecord, type InsertTravelRecord, type CountryData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  saveTravelRecord(record: InsertTravelRecord): Promise<TravelRecord>;
  getTravelRecord(countryName: string): Promise<TravelRecord | undefined>;
  getAllTravelRecords(): Promise<TravelRecord[]>;
}

export class MemStorage implements IStorage {
  private records: Map<string, TravelRecord>;

  constructor() {
    this.records = new Map();
  }

  async saveTravelRecord(insertRecord: InsertTravelRecord): Promise<TravelRecord> {
    const id = randomUUID();
    const record: TravelRecord = {
      ...insertRecord,
      id,
      searchTimestamp: new Date(),
    };
    this.records.set(id, record);
    return record;
  }

  async getTravelRecord(countryName: string): Promise<TravelRecord | undefined> {
    return Array.from(this.records.values()).find(
      (record) => record.countryName.toLowerCase() === countryName.toLowerCase()
    );
  }

  async getAllTravelRecords(): Promise<TravelRecord[]> {
    return Array.from(this.records.values());
  }
}

export const storage = new MemStorage();
