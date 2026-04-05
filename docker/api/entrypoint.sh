#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma migrate deploy

# Seed only if no users exist yet
USER_COUNT=$(node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.user.count().then(c => { console.log(c); p.\$disconnect(); });
")

if [ "$USER_COUNT" = "0" ]; then
  echo "No users found — seeding database..."
  npx prisma db seed
else
  echo "Database already seeded ($USER_COUNT users found), skipping."
fi

echo "Starting server..."
exec node dist/src/app.js
