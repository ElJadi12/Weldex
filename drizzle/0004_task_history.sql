CREATE TABLE `task_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`task_id` text NOT NULL,
	`actor` text NOT NULL,
	`stamp` integer NOT NULL,
	`action` text NOT NULL,
	`previous` text,
	`next` text
);
