import { mysqlTable, int, varchar, text, json, timestamp } from 'drizzle-orm/mysql-core';

export interface IngredientItem {
  amount: number | null;
  unit: string;
  name: string;
}

export const recipes = mysqlTable('recipes', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  description: text('description').notNull(),
  prepTimeMinutes: int('prep_time_minutes').notNull(),
  cookTimeMinutes: int('cook_time_minutes').notNull(),
  servings: int('servings').notNull(),
  difficulty: varchar('difficulty', { length: 50 }).notNull(),
  ingredients: json('ingredients').$type<IngredientItem[]>().notNull(),
  steps: json('steps').$type<string[]>().notNull(),
  imageUrl: varchar('image_url', { length: 500 }),
  origin: varchar('origin', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});