ALTER TABLE "cards" ALTER COLUMN "credit_limit" SET DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "cards" ALTER COLUMN "closing_day" SET DEFAULT 5;--> statement-breakpoint
ALTER TABLE "cards" ALTER COLUMN "due_day" SET DEFAULT 12;--> statement-breakpoint
ALTER TABLE "user_settings" ALTER COLUMN "gamertag" SET DEFAULT 'K4';--> statement-breakpoint
ALTER TABLE "cards" ADD COLUMN IF NOT EXISTS "card_type" varchar(30) DEFAULT 'credit' NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD COLUMN IF NOT EXISTS "balance" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD COLUMN IF NOT EXISTS "user_limit" numeric(12, 2);