#!/bin/sh
set -e

################################################################################
# Docker Entrypoint Script for Starter MFE
# 
# This script generates env.js from environment variables at container startup
# allowing runtime configuration without rebuilding the Docker image
################################################################################

echo "🚀 Starting Dashboard APBN Catalogue MFE..."

# Deliberately NO default: an unset variable must produce an empty value in
# env.js so the app falls through to the demo URL baked into environment.ts.
# Writing a placeholder here (it used to be http://localhost:5000) would be
# picked up as real configuration and shadow that fallback.
export DASHBOARD_APBN_CATALOGUE_API_URL=${DASHBOARD_APBN_CATALOGUE_API_URL:-}

echo "📝 Generating runtime configuration..."
if [ -n "$DASHBOARD_APBN_CATALOGUE_API_URL" ]; then
  echo "   DASHBOARD_APBN_CATALOGUE_API_URL: $DASHBOARD_APBN_CATALOGUE_API_URL"
else
  echo "   DASHBOARD_APBN_CATALOGUE_API_URL: (not set — using the demo URL from the build)"
fi

# Generate env.js from template
envsubst < /etc/nginx/env.template.js > /usr/share/nginx/html/env.js

echo "✅ Configuration complete!"
echo "🌐 Starting nginx..."

# Execute CMD
exec "$@"
