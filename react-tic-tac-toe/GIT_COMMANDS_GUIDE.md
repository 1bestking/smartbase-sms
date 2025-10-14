# Git Commands Guide - Simple Explanations

**Project:** React Tic-Tac-Toe  
**For:** Students & Beginners  
**Date:** October 2025  

---

## 📚 Table of Contents

1. [Basic Setup Commands](#1-basic-setup-commands)
2. [Daily Workflow Commands](#2-daily-workflow-commands)
3. [Branching Commands](#3-branching-commands)
4. [Collaboration Commands](#4-collaboration-commands)
5. [Adding Collaborators](#5-adding-collaborators)
6. [Viewing History](#6-viewing-history)
7. [Undoing Changes](#7-undoing-changes)
8. [Common Workflows](#8-common-workflows)

---

## 1. Basic Setup Commands

### Initialize Git in Your Project

```bash
git init
```

**What it does:** Creates a new Git repository in your current folder  
**When to use:** When starting a new project  
**Simple explanation:** Think of it as saying "Hey Git, start tracking changes in this folder!"

---

### Configure Your Identity

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

**What it does:** Sets your name and email for all commits  
**When to use:** Once, when you first install Git  
**Simple explanation:** Like signing your name on your homework so the teacher knows who did it

---

### Check Your Configuration

```bash
git config --list
```

**What it does:** Shows all your Git settings  
**Simple explanation:** See what Git knows about you

---

## 2. Daily Workflow Commands

### The Golden Triangle: Add → Commit → Push

#### Step 1: Check What Changed

```bash
git status
```

**What it does:** Shows which files were added, modified, or deleted  
**When to use:** Before adding or committing  
**Simple explanation:** Like checking your backpack before leaving for school - what's changed?

**Example Output:**
```
On branch main
Changes not staged for commit:
  modified:   App.tsx
  
Untracked files:
  NewFile.tsx
```

---

#### Step 2: Add Files to Staging Area

```bash
# Add a specific file
git add filename.txt

# Add all changed files
git add .

# Add multiple specific files
git add file1.txt file2.txt file3.txt

# Add all files in a folder
git add foldername/
```

**What it does:** Prepares files to be committed (saved)  
**When to use:** After making changes you want to save  
**Simple explanation:** Like putting homework in your backpack - you're getting ready to submit it

**Real Examples:**
```bash
git add App.tsx                    # Add one file
git add components/Board.tsx       # Add file in folder
git add .                          # Add everything
```

---

#### Step 3: Commit (Save) Your Changes

```bash
git commit -m "Your message describing the change"
```

**What it does:** Saves your changes with a description  
**When to use:** After adding files  
**Simple explanation:** Like taking a snapshot of your work with a label

**Good Commit Messages:**
```bash
git commit -m "Add login feature"
git commit -m "Fix bug in calculator"
git commit -m "Update README with setup instructions"
git commit -m "docs: Add documentation for API"
git commit -m "feat: Add user profile page"
```

**Bad Commit Messages:**
```bash
git commit -m "update"           # Too vague
git commit -m "stuff"            # What stuff?
git commit -m "asdfgh"           # No meaning
```

---

#### Step 4: Push to GitHub

```bash
git push
```

**What it does:** Uploads your commits to GitHub  
**When to use:** After committing  
**Simple explanation:** Like turning in your homework - you're sending it to the teacher

**First Time Push:**
```bash
git push -u origin main
```

**What the flags mean:**
- `-u` = "remember this for next time"
- `origin` = the name of your GitHub repository
- `main` = the branch you're pushing to

---

## 3. Branching Commands

### What is a Branch?

**Simple explanation:** A branch is like a parallel universe for your code. You can experiment without breaking the main version.

---

### Create a New Branch

```bash
git branch branch-name
```

**What it does:** Creates a new branch  
**Simple explanation:** Creates a copy of your code to work on separately

---

### Switch to a Branch

```bash
git checkout branch-name
```

**What it does:** Switches to a different branch  
**Simple explanation:** Like opening a different notebook

---

### Create AND Switch (Shortcut)

```bash
git checkout -b new-branch-name
```

**What it does:** Creates a new branch and switches to it immediately  
**When to use:** When starting a new feature  
**Simple explanation:** Opens a new blank notebook and starts writing

**Example:**
```bash
git checkout -b feature/add-profile
```

---

### List All Branches

```bash
git branch
```

**What it does:** Shows all branches (current branch has a *)  
**Simple explanation:** See all your notebooks

**Output:**
```
  develop
  feature/add-testing
* main            ← You are here
```

---

### Delete a Branch

```bash
git branch -d branch-name
```

**What it does:** Deletes a branch (safe - only if merged)  
**Force delete:**
```bash
git branch -D branch-name
```

---

### Merge a Branch

```bash
git checkout main
git merge feature-branch
```

**What it does:** Combines changes from another branch into your current branch  
**Simple explanation:** Copy your work from the experimental notebook into your main notebook

---

## 4. Collaboration Commands

### Clone a Repository

```bash
git clone https://github.com/username/repository.git
```

**What it does:** Downloads a copy of a repository from GitHub  
**When to use:** When joining an existing project  
**Simple explanation:** Like photocopying someone else's homework to work on your own copy

**Example:**
```bash
git clone https://github.com/1bestking/my-presentation.git
```

---

### Pull Changes from GitHub

```bash
git pull
```

**What it does:** Downloads and merges changes from GitHub  
**When to use:** Before starting work each day  
**Simple explanation:** Like getting the latest version of a group project from the shared folder

**What it really does:**
```bash
# git pull is actually two commands:
git fetch    # Download changes
git merge    # Combine them with your work
```

---

### Fetch Changes (Don't Merge Yet)

```bash
git fetch
```

**What it does:** Downloads changes but doesn't combine them  
**When to use:** When you want to see what changed before merging  
**Simple explanation:** Like looking at what your teammate did without copying it yet

---

### Push to a Specific Branch

```bash
git push origin branch-name
```

**What it does:** Pushes commits to a specific branch on GitHub  

**Examples:**
```bash
git push origin main
git push origin develop
git push origin feature/new-feature
```

---

## 5. Adding Collaborators

### On GitHub Website (Easiest Way)

**Step 1:** Go to your repository on GitHub  
**URL:** https://github.com/1bestking/my-presentation

**Step 2:** Click "Settings" tab

**Step 3:** Click "Collaborators" in the left sidebar

**Step 4:** Click "Add people" button

**Step 5:** Enter their GitHub username or email

**Step 6:** Click "Add [username] to this repository"

**Step 7:** They will receive an invitation email

**Step 8:** They must accept the invitation

---

### What Collaborators Can Do

After accepting:
- ✅ Clone your repository
- ✅ Push commits
- ✅ Create branches
- ✅ Create pull requests
- ✅ Review code

---

### Collaborator Workflow

**For the Collaborator:**

```bash
# 1. Clone the repository
git clone https://github.com/1bestking/my-presentation.git

# 2. Navigate to the folder
cd my-presentation

# 3. Create a new branch for their work
git checkout -b feature/their-feature

# 4. Make changes to files
# (edit code in their editor)

# 5. Add changes
git add .

# 6. Commit changes
git commit -m "Add their feature"

# 7. Push to GitHub
git push origin feature/their-feature

# 8. Create a Pull Request on GitHub
# (done through website)
```

---

## 6. Viewing History

### View Commit History

```bash
git log
```

**What it does:** Shows all commits  
**Simple explanation:** Like reading your homework history

**Output:**
```
commit 5aa1d46...
Author: Your Name <you@email.com>
Date:   Tue Oct 14 11:30:00 2025

    docs: Add configuration verification
```

---

### View Compact History

```bash
git log --oneline
```

**What it does:** Shows commits in one line each  

**Output:**
```
5aa1d46 docs: Add configuration verification
9fd4168 docs: Add Git version control verification
79ba050 docs: Add code structure verification
```

---

### View History with Graph

```bash
git log --graph --oneline --all
```

**What it does:** Shows branches as a graph  

**Output:**
```
* 5aa1d46 (HEAD -> main) docs: Add config verification
* 9fd4168 docs: Add Git verification
*   b5a9457 Merge develop into main
|\  
| * b69c4c8 Merge feature/add-presentation
```

---

### View Changes in a Commit

```bash
git show commit-hash
```

**Example:**
```bash
git show 5aa1d46
```

---

## 7. Undoing Changes

### Undo Changes Before Commit

```bash
# Undo changes to a specific file
git checkout -- filename.txt

# Undo all changes
git checkout -- .
```

**What it does:** Throws away your changes (careful!)  
**Simple explanation:** Erases your pencil marks before turning in homework

---

### Unstage a File (Keep Changes)

```bash
git reset filename.txt
```

**What it does:** Removes file from staging but keeps your changes  
**Simple explanation:** Take homework out of backpack but keep working on it

---

### Undo Last Commit (Keep Changes)

```bash
git reset --soft HEAD~1
```

**What it does:** Undoes last commit but keeps your changes  
**Simple explanation:** Unsubmit homework but keep the work

---

### Undo Last Commit (Delete Changes)

```bash
git reset --hard HEAD~1
```

**What it does:** Undoes last commit AND deletes changes (CAREFUL!)  
**Simple explanation:** Unsubmit homework and throw it away

---

## 8. Common Workflows

### Daily Solo Workflow

```bash
# Morning: Get latest code
git pull

# Work on code (edit files)

# Afternoon: Save work
git status                      # See what changed
git add .                       # Stage all changes
git commit -m "Your message"    # Commit
git push                        # Upload to GitHub
```

---

### Feature Branch Workflow

```bash
# 1. Create feature branch
git checkout -b feature/new-feature

# 2. Make changes and commit
git add .
git commit -m "Add new feature"

# 3. Push feature branch
git push origin feature/new-feature

# 4. Switch back to main
git checkout main

# 5. Merge feature (or do it on GitHub)
git merge feature/new-feature

# 6. Push to main
git push
```

---

### Collaboration Workflow

```bash
# 1. Get latest changes BEFORE working
git pull

# 2. Create your branch
git checkout -b your-feature

# 3. Make changes and commit
git add .
git commit -m "Your change"

# 4. Get latest changes again (in case someone else pushed)
git checkout main
git pull
git checkout your-feature

# 5. Merge main into your branch
git merge main

# 6. Fix any conflicts if needed

# 7. Push your branch
git push origin your-feature

# 8. Create Pull Request on GitHub
```

---

## 9. Working with Remotes

### View Remote Repositories

```bash
git remote -v
```

**Output:**
```
origin  https://github.com/1bestking/my-presentation.git (fetch)
origin  https://github.com/1bestking/my-presentation.git (push)
```

---

### Add a Remote

```bash
git remote add origin https://github.com/username/repo.git
```

**When to use:** First time connecting local code to GitHub

---

### Change Remote URL

```bash
git remote set-url origin https://github.com/username/new-repo.git
```

---

### Remove a Remote

```bash
git remote remove origin
```

---

## 10. Useful Shortcuts

### Add and Commit in One Command

```bash
git commit -am "Your message"
```

**What it does:** Adds all modified files AND commits  
**Note:** Only works for files already tracked by Git (not new files)

---

### Create Branch and Switch in One Command

```bash
git checkout -b new-branch
```

**What it does:** Creates and switches to new branch

---

### Push and Set Upstream in One Command

```bash
git push -u origin branch-name
```

**What it does:** Pushes and sets up tracking  
**Benefit:** Next time you can just type `git push`

---

## 11. Common Mistakes & Fixes

### Mistake 1: Forgot to Add Files

```bash
# Oops, committed without adding all files
git add forgotten-file.txt
git commit --amend --no-edit
```

**What it does:** Adds file to previous commit

---

### Mistake 2: Wrong Commit Message

```bash
git commit --amend -m "New correct message"
```

**What it does:** Changes last commit message

---

### Mistake 3: Committed to Wrong Branch

```bash
# You're on main but meant to be on feature branch
git checkout -b correct-branch    # Create correct branch
git checkout main                 # Go back to main
git reset --hard HEAD~1           # Remove commit from main
```

---

### Mistake 4: Need to Ignore Files

**Create `.gitignore` file:**
```bash
# In your project root
echo "node_modules/" >> .gitignore
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Add gitignore"
```

---

## 12. Git Cheat Sheet

### Quick Reference

```bash
# Setup
git init                          # Start Git in folder
git clone <url>                   # Copy repository

# Daily use
git status                        # What changed?
git add .                         # Stage all changes
git commit -m "message"           # Save changes
git push                          # Upload to GitHub
git pull                          # Download from GitHub

# Branching
git branch                        # List branches
git checkout -b <name>            # Create & switch branch
git merge <branch>                # Merge branch

# History
git log                           # View commits
git log --oneline                 # Compact view

# Undo
git checkout -- <file>            # Discard changes
git reset HEAD <file>             # Unstage file
git reset --soft HEAD~1           # Undo last commit
```

---

## 13. Visual Guide

### Git Workflow Diagram

```
Working Directory  →  Staging Area  →  Local Repository  →  GitHub
     (edit)            (git add)        (git commit)        (git push)
       
       ↑                   ↑                   ↑                 ↑
   Your files         Ready to save      Saved locally    Saved online
```

---

### Branch Workflow Diagram

```
main ──────●────●────●────●────────●
            \              \       /
             \              \     /
feature       ●────●────●────●──┘
           (create)  (work)  (merge)
```

---

## 14. For Your Project

### Your Current Setup

```bash
# Your repository
https://github.com/1bestking/my-presentation

# Your branches
main                  ← Production
develop               ← Integration
feature/add-testing   ← Testing docs
feature/add-presentation ← Presentation docs
```

---

### To Add a Collaborator to YOUR Project

**1. Go to:** https://github.com/1bestking/my-presentation/settings/access

**2. Click:** "Collaborators"

**3. Click:** "Add people"

**4. Enter:** Their GitHub username

**5. Click:** "Add [username] to this repository"

**6. They Accept:** They'll get an email invitation

---

### When They Accept

They can run:
```bash
git clone https://github.com/1bestking/my-presentation.git
cd my-presentation
git checkout -b their-feature
# ... make changes ...
git add .
git commit -m "Their changes"
git push origin their-feature
```

Then create a Pull Request on GitHub for you to review!

---

## 15. Important Tips

### ✅ DO:
- Commit often (every small change)
- Write clear commit messages
- Pull before you start working
- Create branches for new features
- Review code before merging

### ❌ DON'T:
- Commit passwords or API keys
- Push to main directly (use branches)
- Force push (`git push --force`) unless you know what you're doing
- Commit large binary files
- Leave broken code in main branch

---

## 16. Getting Help

### In Terminal

```bash
git help                    # General help
git help commit             # Help for commit command
git <command> --help        # Help for any command
```

---

## 📝 Quick Start for Your Teammates

**If someone wants to work on your project:**

```bash
# 1. They clone your repository
git clone https://github.com/1bestking/my-presentation.git

# 2. Navigate into folder
cd my-presentation

# 3. Install dependencies
npm install

# 4. Create their branch
git checkout -b feature/their-work

# 5. Make changes...

# 6. Save and push
git add .
git commit -m "Describe their changes"
git push origin feature/their-work

# 7. They create Pull Request on GitHub for you to review
```

---

## 🎯 Summary

**Three Most Important Commands:**
```bash
git add .                  # Stage changes
git commit -m "message"    # Save changes
git push                   # Upload to GitHub
```

**Remember:**
- **Add** = Prepare changes
- **Commit** = Save changes locally
- **Push** = Upload to GitHub
- **Pull** = Download from GitHub

---

**Document Version:** 1.0  
**Date:** October 2025  
**Status:** Complete Guide ✅

**Your Repository:** https://github.com/1bestking/my-presentation
