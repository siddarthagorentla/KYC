# 🚀 GitHub Setup Guide

This guide will help you push your KYC project to GitHub.

---

## ✅ Pre-Push Checklist

Before pushing to GitHub, ensure:

- [ ] All `.env` files are listed in `.gitignore`
- [ ] API keys are removed from committed files
- [ ] Sensitive data is excluded
- [ ] `node_modules/` is ignored
- [ ] Build outputs (`dist/`, `build/`) are ignored
- [ ] Upload folders are ignored

---

## 📝 Step-by-Step Instructions

### 1. Verify Gitignore

Check that `.gitignore` is working:

```bash
# From project root
git status
```

**✅ Good Output:**

- Should NOT show `.env` files
- Should NOT show `node_modules/`
- Should NOT show `dist/` or `build/`
- Should NOT show uploaded files

**❌ Bad Output (if you see these):**

```
backend/.env
frontend/.env
node_modules/
backend/uploads/*.jpg
```

If you see these, run:

```bash
git rm --cached backend/.env
git rm --cached frontend/.env
git rm --cached -r node_modules/
```

### 2. Remove Sensitive Data from .env Files

**⚠️ CRITICAL**: Make sure your actual `.env` files are NOT being tracked:

```bash
# Check if .env is tracked
git ls-files | grep ".env"
```

If any `.env` files show up:

```bash
# Remove them from git (keeps the file locally)
git rm --cached backend/.env
git rm --cached frontend/.env
git rm --cached frontend/.env.local
```

### 3. Initialize Git Repository

If not already initialized:

```bash
# From project root
git init
```

### 4. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `kyc-verification-system` (or your choice)
3. Description: "AI-Powered KYC Verification System using Google Gemini AI"
4. **Do NOT** initialize with README (we already have one)
5. **Do NOT** add .gitignore (we already have one)
6. Click "Create repository"

### 5. Add Remote and Push

```bash
# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/kyc-verification-system.git

# Stage all files
git add .

# Check what will be committed
git status

# Commit
git commit -m "Initial commit: AI-Powered KYC Verification System

Features:
- Multi-step KYC form with document upload
- AI-powered verification using Google Gemini
- Face matching and risk assessment
- Admin dashboard with JWT authentication
- PostgreSQL database integration
- Dark mode support
- Comprehensive audit trail"

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## 🔐 Security Best Practices

### After Pushing to GitHub:

1. **Verify no secrets were pushed:**
   ```bash
   # Check GitHub repository
   # Go to: https://github.com/YOUR_USERNAME/kyc-verification-system
   # Search for: GEMINI_API_KEY or JWT_SECRET
   # Result should be: "We couldn't find any code matching..."
   ```

2. **If secrets were accidentally pushed:**
   ```bash
   # Rotate ALL secrets immediately!
   # 1. Generate new Gemini API key at: https://aistudio.google.com/apikey
   # 2. Generate new JWT_SECRET: openssl rand -base64 32
   # 3. Update your local .env files
   # 4. Consider using GitHub's secret scanning
   ```

3. **Enable GitHub Security Features:**
    - Go to: Settings → Security & analysis
    - Enable: Dependency graph
    - Enable: Dependabot alerts
    - Enable: Dependabot security updates
    - Enable: Secret scanning

---

## 📦 After Cloning (For Other Developers)

When someone clones your repository:

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/kyc-verification-system.git
cd kyc-verification-system

# 2. Setup backend
cd backend
cp .env.example .env
# Edit .env with real values
npm install

# 3. Setup frontend
cd ../frontend
cp .env.example .env.local
# Edit .env.local if needed
npm install

# 4. Setup database
# Follow DATABASE_SETUP.md instructions

# 5. Run the application
# Terminal 1: cd backend && npm run dev
# Terminal 2: cd frontend && npm run dev
```

---

## 🌿 Branch Strategy (Recommended)

```bash
# Create development branch
git checkout -b develop

# Create feature branches
git checkout -b feature/user-notifications
git checkout -b feature/email-verification
git checkout -b fix/login-bug

# After completing a feature
git checkout develop
git merge feature/user-notifications
git push origin develop

# For production release
git checkout main
git merge develop
git tag -a v1.0.0 -m "Version 1.0.0"
git push origin main --tags
```

---

## 📋 Useful Git Commands

```bash
# Check what's being tracked
git ls-files

# View .gitignore rules in action
git status --ignored

# Remove all untracked files (BE CAREFUL!)
git clean -fd

# Undo last commit (keep changes)
git reset --soft HEAD~1

# View commit history
git log --oneline --graph --decorate

# Create a release
git tag -a v1.0.0 -m "First stable release"
git push origin v1.0.0
```

---

## 🔄 Keeping Secrets Safe

### Method 1: Environment Variables (Current)

```bash
# .env files in .gitignore
# .env.example checked into git
```

### Method 2: GitHub Secrets (For CI/CD)

1. Go to: Settings → Secrets and variables → Actions
2. Click: New repository secret
3. Add secrets:
    - `GEMINI_API_KEY`
    - `JWT_SECRET`
    - `DB_PASSWORD`

### Method 3: Secret Management Tools (Production)

- AWS Secrets Manager
- HashiCorp Vault
- Azure Key Vault
- Google Secret Manager

---

## 📊 Optional: Add Repository Badges

Add these to your README.md:

```markdown
![Build Status](https://github.com/YOUR_USERNAME/kyc-verification-system/workflows/CI/badge.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
```

---

## ✅ Final Checklist

Before sharing your repository:

- [ ] README.md is complete and accurate
- [ ] .gitignore is properly configured
- [ ] No secrets in committed code
- [ ] .env.example files are present
- [ ] LICENSE file is added (if applicable)
- [ ] Database schema is included
- [ ] Installation instructions are clear
- [ ] API documentation is complete
- [ ] Contributing guidelines are added (optional)
- [ ] Security contact is provided

---

## 🎉 You're Done!

Your repository is now ready to share!

**Repository URL:** `https://github.com/YOUR_USERNAME/kyc-verification-system`

**Clone URL:** `git clone https://github.com/YOUR_USERNAME/kyc-verification-system.git`

---

**Need Help?**

- GitHub Docs: https://docs.github.com
- Git Documentation: https://git-scm.com/doc
- Pro Git Book: https://git-scm.com/book/en/v2
