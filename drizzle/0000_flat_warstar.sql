CREATE TABLE "pilgrim_workspaces" (
	"id" uuid PRIMARY KEY NOT NULL,
	"account_id" uuid,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pilgrim_workspaces_account_id_unique" UNIQUE("account_id")
);
