# SmartBase Deployment Guide

## 🚀 Complete Production Deployment Guide

This guide covers deploying your SmartBase School Management System to production using Firebase Hosting.

---

## Prerequisites

- ✅ Firebase project created and configured
- ✅ Firebase CLI installed (`npm install -g firebase-tools`)
- ✅ Node.js 16+ installed
- ✅ All environment variables configured
- ✅ Production build tested locally

---

## Step 1: Prepare for Deployment

### 1.1 Update Environment Variables

Create `.env.production`:
```env
VITE_FIREBASE_API_KEY=your_production_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-production-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 1.2 Build Production Bundle

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Test production build locally
npm run preview
```

### 1.3 Verify Build Output

Check `dist/` folder for:
- ✅ index.html
- ✅ assets/ folder with bundled JS/CSS
- ✅ Static assets (images, fonts)
- ✅ All files properly minified

---

## Step 2: Firebase Hosting Setup

### 2.1 Login to Firebase

```bash
firebase login
```

### 2.2 Initialize Firebase

```bash
firebase init
```

Select:
- ✅ Hosting
- ✅ Firestore (if not already)
- ✅ Storage
- ✅ Functions

**Configuration:**
```
What do you want to use as your public directory? dist
Configure as a single-page app (rewrite all urls to /index.html)? Yes
Set up automatic builds and deploys with GitHub? (optional) Yes/No
```

### 2.3 Update `firebase.json`

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": {
    "rules": "storage.rules"
  },
  "functions": {
    "source": "functions"
  }
}
```

---

## Step 3: Deploy Security Rules

### 3.1 Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### 3.2 Deploy Firestore Indexes

```bash
firebase deploy --only firestore:indexes
```

### 3.3 Deploy Storage Rules

```bash
firebase deploy --only storage
```

---

## Step 4: Deploy Cloud Functions

### 4.1 Install Function Dependencies

```bash
cd functions
npm install
cd ..
```

### 4.2 Deploy Functions

```bash
# Deploy all functions
firebase deploy --only functions

# Or deploy specific functions
firebase deploy --only functions:onGradeCreated,functions:onAssignmentCreated
```

---

## Step 5: Deploy Frontend Application

### 5.1 Full Deployment

```bash
# Deploy everything
firebase deploy

# Or deploy only hosting
firebase deploy --only hosting
```

### 5.2 Verify Deployment

```bash
# Check deployment status
firebase hosting:sites:list

# View your site
firebase open hosting:site
```

---

## Step 6: Custom Domain Setup (Optional)

### 6.1 Add Custom Domain

```bash
firebase hosting:sites:create your-school-name
```

Or via Firebase Console:
1. Go to Hosting > Add custom domain
2. Enter your domain (e.g., `school.example.com`)
3. Follow verification steps
4. Add DNS records

### 6.2 DNS Configuration

Add these records to your DNS provider:

**A Records:**
```
@    A    151.101.1.195
@    A    151.101.65.195
```

**Or CNAME:**
```
www  CNAME  your-project.web.app
```

### 6.3 SSL Certificate

Firebase automatically provisions SSL certificates (may take 24-48 hours).

---

## Step 7: Environment-Specific Configuration

### 7.1 Development

```bash
# Use development Firebase project
firebase use development
firebase deploy
```

### 7.2 Staging

```bash
# Use staging Firebase project
firebase use staging
firebase deploy
```

### 7.3 Production

```bash
# Use production Firebase project
firebase use production
firebase deploy
```

---

## Step 8: CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/firebase-deploy.yml`:

```yaml
name: Deploy to Firebase

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.FIREBASE_APP_ID }}
      
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: your-project-id
```

---

## Step 9: Post-Deployment Checklist

### ✅ Verify Deployment

- [ ] Website loads correctly
- [ ] Authentication works
- [ ] Database reads/writes function
- [ ] File uploads work
- [ ] All pages accessible
- [ ] Mobile responsive
- [ ] SSL certificate active
- [ ] Custom domain resolves

### ✅ Test All User Roles

- [ ] Student login and features
- [ ] Parent login and access
- [ ] Teacher assignment creation
- [ ] Admin user management
- [ ] Registration operator functions
- [ ] Super admin analytics

### ✅ Monitor Performance

```bash
# View function logs
firebase functions:log

# View hosting traffic
firebase hosting:sites:get
```

---

## Step 10: Monitoring & Maintenance

### 10.1 Set Up Alerts

In Firebase Console:
1. **Performance Monitoring** > Enable
2. **Crashlytics** > Enable (for mobile)
3. **Budget Alerts** > Set spending limits

### 10.2 Regular Maintenance

**Weekly:**
- Check error logs
- Review analytics
- Monitor storage usage

**Monthly:**
- Review security rules
- Update dependencies
- Performance optimization
- Cost analysis

**Quarterly:**
- Security audit
- Backup verification
- Disaster recovery test

---

## Step 11: Rollback Procedure

### If Deployment Fails:

```bash
# List recent deployments
firebase hosting:releases:list

# Rollback to previous version
firebase hosting:rollback
```

### Manual Rollback:

```bash
# Switch to previous git commit
git checkout <previous-commit-hash>

# Rebuild and redeploy
npm run build
firebase deploy --only hosting
```

---

## Step 12: Performance Optimization

### 12.1 Enable Compression

Already configured in `firebase.json` headers.

### 12.2 CDN Configuration

Firebase Hosting automatically uses CDN.

### 12.3 Image Optimization

```bash
# Install image optimization tool
npm install --save-dev vite-plugin-imagemin

# Add to vite.config.ts
import viteImagemin from 'vite-plugin-imagemin'

export default {
  plugins: [
    viteImagemin({
      gifsicle: { optimizationLevel: 7 },
      optipng: { optimizationLevel: 7 },
      mozjpeg: { quality: 80 },
      svgo: { plugins: [{ removeViewBox: false }] }
    })
  ]
}
```

---

## Troubleshooting

### Issue: Deployment Fails

```bash
# Clear cache
firebase deploy --force

# Check Firebase status
firebase status
```

### Issue: Functions Not Working

```bash
# Check function logs
firebase functions:log --only functionName

# Redeploy specific function
firebase deploy --only functions:functionName
```

### Issue: Database Permission Denied

- Verify security rules are deployed
- Check user authentication
- Review Firestore indexes

### Issue: Slow Load Times

- Enable caching headers
- Optimize bundle size
- Use code splitting
- Compress images

---

## Security Best Practices

1. **Never commit** `.env` files
2. **Use** Firebase security rules
3. **Enable** App Check
4. **Rotate** service account keys regularly
5. **Monitor** suspicious activity
6. **Implement** rate limiting
7. **Use** HTTPS only
8. **Enable** 2FA for admin accounts

---

## Cost Optimization

### Free Tier Limits:
- **Hosting**: 10 GB storage, 360 MB/day transfer
- **Firestore**: 1 GB storage, 50K reads, 20K writes/day
- **Functions**: 2M invocations/month
- **Storage**: 5 GB storage, 1 GB downloads/day

### Reduce Costs:
- Optimize queries (use indexes)
- Implement pagination
- Cache frequently accessed data
- Use Cloud Storage for large files
- Monitor usage regularly

---

## Support & Resources

- **Firebase Documentation**: https://firebase.google.com/docs
- **Firebase Status**: https://status.firebase.google.com/
- **Community**: https://firebase.google.com/community
- **Stack Overflow**: Tag with `firebase`

---

## Deployment Checklist

**Before Deployment:**
- [ ] All tests passing
- [ ] Security rules reviewed
- [ ] Environment variables set
- [ ] Production build tested
- [ ] Backup created

**During Deployment:**
- [ ] Deploy security rules first
- [ ] Deploy functions
- [ ] Deploy hosting
- [ ] Verify deployment

**After Deployment:**
- [ ] Test all features
- [ ] Monitor for errors
- [ ] Notify stakeholders
- [ ] Document deployment

---

**Last Updated:** 2025-01-18
**Status:** Production Ready
**Next Review:** After first deployment
