-- Legacy NextAuth bcrypt hash, unread since 0001 copied it to accounts (provider_id 'credential').
-- Deploy the code without the column first: the auth adapter selects every column of the schema.
ALTER TABLE "users" DROP COLUMN "password";
