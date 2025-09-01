# 🚀 Production Deployment Guide - Krushi Kendra

## 📋 Pre-Deployment Checklist

### ✅ Code Quality
- [ ] All tests passing (`npm run test`)
- [ ] Code linting clean (`npm run lint`)
- [ ] TypeScript compilation successful (`npm run type-check`)
- [ ] Security audit passed (`npm run security-check`)
- [ ] Bundle analysis reviewed (`npm run analyze`)

### ✅ Environment Configuration
- [ ] Production environment variables set
- [ ] API endpoints configured
- [ ] Database migration scripts ready
- [ ] SSL certificates obtained
- [ ] Domain DNS configured

### ✅ Infrastructure
- [ ] Web server configured (Nginx/Apache)
- [ ] CDN setup for static assets
- [ ] Monitoring tools configured
- [ ] Backup strategy implemented
- [ ] Error tracking service enabled

## 🛠️ Deployment Steps

### 1. Build Production Bundle

```bash
# Install dependencies
npm install --production

# Build for production
npm run build:prod

# Verify build output
ls -la dist/
```

### 2. Server Configuration

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    root /var/www/krushi-kendra/dist;
    index index.html;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss;

    # PWA support
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "public, max-age=31536000" always;
    }

    # Service worker
    location /sw.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate" always;
        add_header Pragma "no-cache" always;
        add_header Expires "0" always;
    }

    # Static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable" always;
    }

    # API proxy (if needed)
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Environment Variables

Create `.env.production` file:
```bash
# Copy from env.production.example
cp env.production.example .env.production

# Edit with your production values
nano .env.production
```

### 4. Database Setup

```bash
# Initialize production database
npm run db:migrate:prod

# Seed initial data (if needed)
npm run db:seed:prod
```

### 5. Service Worker Configuration

Ensure `public/sw.js` is properly configured for production:
- Update cache names with version numbers
- Configure appropriate cache strategies
- Set up offline fallback pages

### 6. Monitoring Setup

#### Error Tracking (Sentry)
```javascript
// In your main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.VITE_SENTRY_DSN,
  environment: "production",
  integrations: [
    new Sentry.BrowserTracing(),
  ],
  tracesSampleRate: 0.1,
});
```

#### Analytics (Google Analytics)
```javascript
// In your main.tsx
import ReactGA from 'react-ga4';

ReactGA.initialize(process.env.VITE_GOOGLE_ANALYTICS_ID);
```

## 🔧 Post-Deployment Verification

### 1. Functionality Tests
- [ ] All pages load correctly
- [ ] PWA installation works
- [ ] Offline functionality tested
- [ ] Database operations working
- [ ] Service worker registered

### 2. Performance Tests
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 2s
- [ ] Largest Contentful Paint < 4s
- [ ] Cumulative Layout Shift < 0.1

### 3. Security Tests
- [ ] HTTPS enforced
- [ ] Security headers present
- [ ] No console errors
- [ ] No sensitive data exposed

### 4. Monitoring Verification
- [ ] Error tracking working
- [ ] Analytics data flowing
- [ ] Performance monitoring active
- [ ] Uptime monitoring configured

## 🚨 Rollback Plan

### Quick Rollback
```bash
# Revert to previous version
git checkout HEAD~1
npm run build:prod
sudo systemctl reload nginx
```

### Database Rollback
```bash
# Revert database changes
npm run db:rollback:prod
```

## 📊 Monitoring & Maintenance

### Daily Checks
- [ ] Error rate monitoring
- [ ] Performance metrics review
- [ ] User activity analysis
- [ ] Backup verification

### Weekly Tasks
- [ ] Security updates
- [ ] Performance optimization
- [ ] Database maintenance
- [ ] Log analysis

### Monthly Reviews
- [ ] Full security audit
- [ ] Performance benchmarking
- [ ] User feedback analysis
- [ ] Infrastructure scaling review

## 🔒 Security Considerations

### Data Protection
- [ ] All data encrypted at rest
- [ ] HTTPS enforced everywhere
- [ ] API rate limiting enabled
- [ ] Input validation implemented

### Access Control
- [ ] Admin access restricted
- [ ] Session timeout configured
- [ ] Audit logging enabled
- [ ] Regular access reviews

### Compliance
- [ ] GDPR compliance verified
- [ ] Data retention policies
- [ ] Privacy policy updated
- [ ] Terms of service current

## 📈 Performance Optimization

### Caching Strategy
- [ ] Static assets cached
- [ ] API responses cached
- [ ] Service worker optimized
- [ ] CDN configured

### Bundle Optimization
- [ ] Code splitting implemented
- [ ] Tree shaking enabled
- [ ] Lazy loading configured
- [ ] Bundle size monitored

## 🆘 Emergency Procedures

### Contact Information
- **DevOps Team**: devops@company.com
- **Security Team**: security@company.com
- **Database Admin**: dba@company.com

### Emergency Commands
```bash
# Stop application
sudo systemctl stop nginx

# Emergency maintenance mode
echo "Under maintenance" > /var/www/maintenance.html

# Database backup
npm run db:backup:emergency
```

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Maintainer**: Development Team
