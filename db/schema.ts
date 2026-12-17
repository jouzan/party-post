import {sqliteTable,text} from 'drizzle-orm/sqlite-core'
export const parties=sqliteTable('parties',{id:text().primaryKey(),owner:text().notNull(),title:text().notNull(),whenAt:text().notNull(),place:text().notNull(),note:text().notNull()})
export const replies=sqliteTable('replies',{id:text().primaryKey(),party:text().notNull().references(()=>parties.id),name:text().notNull(),answer:text().notNull(),message:text().notNull()})
