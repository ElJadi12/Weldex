import { integer, sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core';
export const users=sqliteTable('accounts',{
 id:text('id').primaryKey(),login:text('login').notNull().unique(),name:text('name').notNull(),salt:text('salt').notNull(),verifier:text('verifier').notNull(),created:integer('created').notNull()
});
export const sessions=sqliteTable('sessions',{id:text('id').primaryKey(),user:text('account_id').notNull().references(()=>users.id),expires:integer('expires').notNull()});
export const profile=sqliteTable('progress',{uid:text('account_id').notNull().references(()=>users.id),field:text('field').notNull(),value:text('value').notNull()},t=>[primaryKey({columns:[t.uid,t.field]})]);
export const tasks=sqliteTable('assignments',{
 id:text('id').primaryKey(),subject:text('subject').notNull(),steps:text('steps'),title:text('title').notNull(),rank:text('rank').notNull(),due:text('due').notNull(),created:text('created').notNull(),stamp:integer('stamp').notNull(),version:integer('version').notNull().default(1)
});
export const completions=sqliteTable('completions',{
 uid:text('account_id').notNull().references(()=>users.id),task:text('task_id').notNull().references(()=>tasks.id,{onDelete:'cascade'}),day:text('day').notNull(),hour:integer('hour').notNull(),starter:text('starter').notNull()
},t=>[primaryKey({columns:[t.uid,t.task]})]);
export const throttle=sqliteTable('auth_limits',{id:text('id').primaryKey(),tries:integer('tries').notNull(),until:integer('until').notNull()});

// One reserved classroom president. Revocation does not free the invitation.
export const president=sqliteTable('class_president',{
 slot:integer('slot').primaryKey(),
 member:text('account_id').notNull().references(()=>users.id),
 enabled:integer('enabled').notNull().default(1)
});

export const bossSteps=sqliteTable('boss_steps',{
 uid:text('account_id').notNull().references(()=>users.id),
 task:text('task_id').notNull().references(()=>tasks.id,{onDelete:'cascade'}),
 step:integer('step_no').notNull(),
 stamp:integer('stamp').notNull(),
 starter:text('starter').notNull()
},t=>[primaryKey({columns:[t.uid,t.task,t.step]})]);

// Short-lived signup challenges and a limited classroom activity feed.
export const signupTickets=sqliteTable('signup_tickets',{
 id:text('id').primaryKey(), login:text('login').notNull(),proof:text('proof').notNull(),expires:integer('expires').notNull()
});
export const arrivals=sqliteTable('class_arrivals',{
 id:integer('id').primaryKey({autoIncrement:true}),uid:text('account_id').notNull().references(()=>users.id,{onDelete:'cascade'}),stamp:integer('stamp').notNull(),kind:text('kind').notNull()
});

// Independent of assignments so withdrawing a task preserves its history.
export const taskHistory=sqliteTable('task_history',{
 id:integer('id').primaryKey({autoIncrement:true}),
 task:text('task_id').notNull(), actor:text('actor').notNull(),
 stamp:integer('stamp').notNull(), action:text('action').notNull(),
 previous:text('previous'), next:text('next')
});
