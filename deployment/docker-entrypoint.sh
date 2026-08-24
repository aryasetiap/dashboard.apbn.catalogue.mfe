#!/bin/sh
set -e

################################################################################
# Docker Entrypoint Script for Starter MFE
# 
# This script generates env.js from environment variables at container startup
# allowing runtime configuration without rebuilding the Docker image
################################################################################

echo "🚀 Starting Dashboard APBN Catalogue MFE..."

# Set default values if not provided
export DASHBOARD_APBN_CATALOGUE_API_URL=${DASHBOARD_APBN_CATALOGUE_API_URL:-http://localhost:5000}

echo "📝 Generating runtime configuration..."
echo "   DASHBOARD_APBN_CATALOGUE_API_URL: $DASHBOARD_APBN_CATALOGUE_API_URL"

# Generate env.js from template
envsubst < /etc/nginx/env.template.js > /usr/share/nginx/html/env.js

echo "✅ Configuration complete!"
echo "🌐 Starting nginx..."

# Execute CMD
exec "$@"
