ALTER TABLE "boxes" ADD COLUMN "annual_yield_pct" numeric(5, 2) DEFAULT '13.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "boxes" ADD COLUMN "principal_deposited" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "boxes" ADD COLUMN "last_accrual_at" timestamp with time zone DEFAULT now();