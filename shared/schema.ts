import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const travelRecords = pgTable("travel_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // Link record to a user
  countryName: text("country_name").notNull(),
  countryCode: text("country_code").notNull(),
  searchTimestamp: timestamp("search_timestamp").notNull().defaultNow(),
  data: jsonb("data").notNull(),
});

export const insertTravelRecordSchema = createInsertSchema(travelRecords).omit({
  id: true,
  userId: true, // Backend assigns this from session
  searchTimestamp: true,
});

export type InsertTravelRecord = z.infer<typeof insertTravelRecordSchema>;
export type TravelRecord = typeof travelRecords.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// API response types
export const CountryDataSchema = z.object({
  country: z.object({
    name: z.string(),
    capital: z.string(),
    population: z.number(),
    currency: z.string(),
    flag: z.string(),
    code: z.string(),
    coordinates: z.object({
      lat: z.number(),
      lng: z.number(),
    }),
  }),
  safety: z.object({
    level: z.string(),
    percentage: z.number(),
    advisory: z.string(),
    healthInfo: z.array(z.object({
      type: z.enum(['check', 'warning', 'info']),
      message: z.string(),
    })),
  }),
  weather: z.object({
    temperature: z.number(),
    description: z.string(),
    location: z.string(),
    visibility: z.string(),
    humidity: z.number(),
    wind: z.string(),
    windSpeed: z.number(),
    windDirection: z.number(),
    pressure: z.number(),
    cloudiness: z.number(),
    feelsLike: z.number(),
    forecast: z.array(z.object({
      day: z.string(),
      icon: z.string(),
      highTemp: z.number(),
      lowTemp: z.number(),
    })),
  }),
  airQuality: z.object({
    aqi: z.number(),
    pm2_5: z.number(),
    pm10: z.number(),
    no2: z.number(),
    forecast: z.array(z.object({
      time: z.string(),
      value: z.number(),
    })),
  }),
  uvIndex: z.object({
    current: z.number(),
    max: z.number(),
    level: z.string(),
  }),
  emergencyContacts: z.object({
    police: z.string(),
    medical: z.string(),
    tourist: z.string(),
  }),
  timeZone: z.object({
    currentTime: z.string(),
    zone: z.string(),
    date: z.string(),
  }),
});

export type CountryData = z.infer<typeof CountryDataSchema>;
