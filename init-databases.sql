-- Initialize databases for ORACLE Flows
-- This script runs on first PostgreSQL startup

-- Create oracle_flows database (main Activepieces database)
-- Already created via POSTGRES_DB env var, but ensure it exists
SELECT 'CREATE DATABASE oracle_flows'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'oracle_flows')\gexec

-- Grant all privileges to oracle user
GRANT ALL PRIVILEGES ON DATABASE oracle_flows TO oracle;

-- Enable required extensions
\c oracle_flows;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
