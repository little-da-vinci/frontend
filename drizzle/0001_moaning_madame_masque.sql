PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_staff_invitation` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`role` text DEFAULT 'instructor' NOT NULL,
	`requires_approval` integer DEFAULT false NOT NULL,
	`token` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`note` text,
	`invited_by` text,
	`expires_at` integer NOT NULL,
	`accepted_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`invited_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_staff_invitation`("id", "email", "name", "role", "requires_approval", "token", "status", "note", "invited_by", "expires_at", "accepted_at", "created_at", "updated_at") SELECT "id", "email", "name", "role", "requires_approval", "token", "status", "note", "invited_by", "expires_at", "accepted_at", "created_at", "updated_at" FROM `staff_invitation`;--> statement-breakpoint
DROP TABLE `staff_invitation`;--> statement-breakpoint
ALTER TABLE `__new_staff_invitation` RENAME TO `staff_invitation`;--> statement-breakpoint
CREATE UNIQUE INDEX `staff_invitation_token_unique` ON `staff_invitation` (`token`);--> statement-breakpoint
CREATE INDEX `staff_invitation_email_idx` ON `staff_invitation` (`email`);--> statement-breakpoint
CREATE TABLE `__new_user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`role` text DEFAULT 'instructor' NOT NULL,
	`approval_status` text DEFAULT 'pending' NOT NULL,
	`banned` integer DEFAULT false NOT NULL,
	`ban_reason` text,
	`ban_expires` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_user`("id", "name", "email", "email_verified", "image", "role", "approval_status", "banned", "ban_reason", "ban_expires", "created_at", "updated_at") SELECT "id", "name", "email", "email_verified", "image", "role", "approval_status", "banned", "ban_reason", "ban_expires", "created_at", "updated_at" FROM `user`;--> statement-breakpoint
DROP TABLE `user`;--> statement-breakpoint
ALTER TABLE `__new_user` RENAME TO `user`;--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
UPDATE `staff_invitation` SET `role` = 'instructor' WHERE `role` = 'teacher';--> statement-breakpoint
UPDATE `user` SET `role` = 'instructor' WHERE `role` = 'teacher';