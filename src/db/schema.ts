import { pgTable, uuid, varchar, text, timestamp, boolean, pgEnum, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const conversationTypeEnum = pgEnum("conversation_type", ["direct", "group"]);
export const participantRoleEnum = pgEnum("participant_role", ["member", "admin"]);

// Users Table
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  walletAddress: varchar("wallet_address", { length: 66 }).notNull().unique(),
  walletPublicKey: text("wallet_public_key"), // Ed25519 public key from Starkey wallet (for signature verification)
  publicIdentityKey: text("public_identity_key").notNull(),
  signature: text("signature").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastSeenAt: timestamp("last_seen_at"),
});

// Conversations Table
export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: conversationTypeEnum("type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Conversation Participants Table
export const conversationParticipants = pgTable("conversation_participants", {
  conversationId: uuid("conversation_id").references(() => conversations.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
  role: participantRoleEnum("role").default("member"),
}, (t) => ({
  pk: primaryKey({ columns: [t.conversationId, t.userId] }),
}));

// Messages Table
export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").references(() => conversations.id).notNull(),
  senderId: uuid("sender_id").references(() => users.id).notNull(),
  iv: text("iv"),
  ciphertext: text("ciphertext"),
  tag: text("tag"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Dropping simpleMessages as we are moving to proper relation
// export const simpleMessages = ...

// Device Keys Table
export const deviceKeys = pgTable("device_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  deviceId: text("device_id"),
  publicKey: text("public_key").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
});

// Session Keys Table
export const sessionKeys = pgTable("session_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").references(() => conversations.id).notNull(),
  createdBy: uuid("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  participants: many(conversationParticipants),
  messages: many(messages),
  deviceKeys: many(deviceKeys),
}));

export const conversationsRelations = relations(conversations, ({ many }) => ({
  participants: many(conversationParticipants),
  messages: many(messages),
  sessionKeys: many(sessionKeys),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));
