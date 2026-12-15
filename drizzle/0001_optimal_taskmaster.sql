CREATE TABLE `class_president` (
	`slot` integer PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`enabled` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
