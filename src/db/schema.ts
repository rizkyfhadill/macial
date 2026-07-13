import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  jsonb,
  integer,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    username: text("username"),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash"),
    avatarUrl: text("avatar_url"),
    emailVerified: boolean("email_verified").default(false),
    role: text("role", { enum: ["admin", "user"] })
      .default("user")
      .notNull(),
    timezone: text("timezone").default("UTC"),
    notificationPreferences: jsonb("notification_preferences")
      .$type<{ email: boolean; push: boolean; slack: boolean; discord: boolean }>()
      .default({ email: true, push: true, slack: false, discord: false }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    emailIdx: index("users_email_idx").on(t.email),
    usernameIdx: uniqueIndex("users_username_unique").on(t.username),
  })
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // This stores a SHA-256 hash of the browser session token, never the raw token.
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    userIdx: index("sessions_user_idx").on(t.userId),
    expiresIdx: index("sessions_expires_idx").on(t.expiresAt),
  })
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    usedAt: timestamp("used_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({ userIdx: index("reset_tokens_user_idx").on(t.userId) })
);

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider", { enum: ["google", "github"] }).notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    tokenExpiresAt: timestamp("token_expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    providerAccountIdx: uniqueIndex("oauth_provider_account_idx").on(
      t.provider,
      t.providerAccountId
    ),
    userIdx: index("oauth_accounts_user_idx").on(t.userId),
  })
);

export const socialAccounts = pgTable(
  "social_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: text("platform", {
      enum: ["facebook", "instagram", "x", "threads", "pinterest", "tiktok", "linkedin", "youtube"],
    }).notNull(),
    providerUserId: text("provider_user_id"),
    handle: text("handle").notNull(),
    displayName: text("display_name"),
    avatarUrl: text("avatar_url"),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    tokenType: text("token_type"),
    scopes: jsonb("scopes").$type<string[]>().default([]).notNull(),
    tokenExpiresAt: timestamp("token_expires_at"),
    status: text("status", { enum: ["active", "expired", "error"] })
      .default("active")
      .notNull(),
    connectedAt: timestamp("connected_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    userIdx: index("social_accounts_user_idx").on(t.userId),
    userPlatformIdx: uniqueIndex("social_accounts_user_platform_unique").on(t.userId, t.platform),
  })
);

export const postStatusEnum = pgEnum("post_status", ["draft", "scheduled", "published", "failed", "queued"]);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caption: text("caption").notNull(),
    status: postStatusEnum("status").default("draft").notNull(),
    platforms: jsonb("platforms").$type<string[]>().default([]).notNull(),
    mediaUrls: jsonb("media_urls").$type<string[]>().default([]).notNull(),
    mediaType: text("media_type", { enum: ["image", "video", "carousel", "none"] })
      .default("none")
      .notNull(),
    scheduledAt: timestamp("scheduled_at"),
    publishedAt: timestamp("published_at"),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    userIdx: index("posts_user_idx").on(t.userId),
    scheduleIdx: index("posts_schedule_idx").on(t.scheduledAt),
  })
);

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    name: text("name").notNull(),
    type: text("type", { enum: ["image", "video"] }).notNull(),
    size: integer("size").default(0).notNull(),
    folder: text("folder").default("root"),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    favorite: boolean("favorite").default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({ userIdx: index("media_user_idx").on(t.userId) })
);

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["info", "success", "warning", "error"] })
    .default("info")
    .notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiHistory = pgTable("ai_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  feature: text("feature").notNull(),
  input: text("input").notNull(),
  output: text("output").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
