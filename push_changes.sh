#!/bin/bash

# Configuration
BRANCH_NAME="main"
COMMIT_MSG="feat: complete admin panel setup, protected auth flow, light theme, and SQL migrations"

# Add all changes
echo "Adding changes..."
git add .

# Status check
echo "Current Status:"
git status

# Commit
echo "Committing with message: '$COMMIT_MSG'..."
git commit -m "$COMMIT_MSG"

# Push
echo "Pushing to origin $BRANCH_NAME..."
git push origin $BRANCH_NAME

echo "✅ Push complete!"
