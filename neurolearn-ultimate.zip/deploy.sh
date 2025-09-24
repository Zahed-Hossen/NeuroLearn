#!/bin/bash
# NeuroLearn Deployment Script

echo "🚀 Deploying NeuroLearn App..."

# Method 1: GitHub Pages
if [ "$1" = "github" ]; then
    echo "📦 Setting up GitHub Pages deployment..."
    echo "1. Create new GitHub repository"
    echo "2. Upload all files from the app folder"
    echo "3. Go to Settings > Pages > Deploy from main branch"
    echo "4. Your app will be live at https://yourusername.github.io/neurolearn"
fi

# Method 2: Netlify
if [ "$1" = "netlify" ]; then
    echo "📦 Setting up Netlify deployment..."
    echo "1. Go to netlify.com"
    echo "2. Drag and drop your app folder"
    echo "3. Get instant URL"
    echo "4. Optional: Add custom domain"
fi

# Method 3: Local development
if [ "$1" = "local" ]; then
    echo "🔧 Starting local development server..."
    if command -v python3 &> /dev/null; then
        echo "Starting Python server on http://localhost:8000"
        python3 -m http.server 8000
    elif command -v python &> /dev/null; then
        echo "Starting Python server on http://localhost:8000"
        python -m http.server 8000
    elif command -v npx &> /dev/null; then
        echo "Starting Node.js server..."
        npx http-server
    else
        echo "❌ No suitable HTTP server found. Please install Python or Node.js"
    fi
fi

echo "✅ Deployment complete!"
