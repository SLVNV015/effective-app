#!/bin/sh
set -e

echo "Waiting for postgres to start..."
until pg_isready -d "$DATABASE_URL"; do
  sleep 1
done

echo "Running migrations..."
npx prisma migrate deploy

echo "Running seed script..."
node dist/infra/db/seed.js

echo "Starting app..."
exec node dist/server.js
