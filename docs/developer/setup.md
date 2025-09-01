# Development Setup

This guide will help you set up the Krushi Kendra development environment.

## Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **Git**: For version control
- **Database**: SQLite (included) or PostgreSQL for multi-counter

## 🚀 Quick Setup

### 1. Clone the Repository

```bash
git clone https://github.com/krushikendra/krushi-kendra-app.git
cd krushi-kendra-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure it:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Database
DATABASE_URL="file:./dev.db"
DATABASE_TYPE="sqlite"

# Google Drive (for backup/restore)
GOOGLE_DRIVE_CLIENT_ID="your-client-id"
GOOGLE_DRIVE_CLIENT_SECRET="your-client-secret"

# Encryption
ENCRYPTION_KEY="your-encryption-key"

# Server
PORT=3001
NODE_ENV=development
```

### 4. Database Setup

Initialize the database with seed data:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Start Development

#### Desktop App
```bash
npm run desktop
```

#### PWA
```bash
npm run pwa
```

#### Server
```bash
npm run server
```

#### All Applications
```bash
npm run dev
```

## 🏗️ Project Structure

```
krushi-kendra-app/
├── apps/
│   ├── desktop/          # Electron desktop app
│   ├── pwa/             # Progressive Web App
│   └── server/          # Node.js server
├── packages/
│   ├── ui/              # Shared UI components
│   ├── db/              # Database schema & ORM
│   ├── auth/            # Authentication & licensing
│   ├── backup/          # Backup & restore
│   ├── billing/         # Billing engine
│   └── utils/           # Shared utilities
├── tests/
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
└── docs/                # Documentation
```

## 🔧 Development Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start all applications in development mode |
| `npm run desktop` | Start desktop app only |
| `npm run pwa` | Start PWA only |
| `npm run server` | Start server only |
| `npm run build` | Build all applications |
| `npm run test` | Run all tests |
| `npm run lint` | Run linting |
| `npm run type-check` | Run TypeScript type checking |

## 🗄️ Database Development

### Prisma Commands

```bash
# Generate Prisma client
npm run db:generate

# Push schema changes to database
npm run db:push

# Run migrations
npm run db:migrate

# Reset database
npm run db:reset

# Seed database
npm run db:seed

# Open Prisma Studio
npm run db:studio
```

### Database Schema Changes

1. Modify `packages/db/prisma/schema.prisma`
2. Run `npm run db:generate` to update client
3. Run `npm run db:push` to apply changes
4. Update seed data if needed

## 🧪 Testing

### Unit Tests
```bash
npm run test:unit
```

### Integration Tests
```bash
npm run test:integration
```

### All Tests
```bash
npm run test
```

### Test Coverage
```bash
npm run test:coverage
```

## 📱 PWA Development

The PWA includes:
- Service Worker for offline functionality
- IndexedDB for local data storage
- Responsive design for mobile/tablet
- Install prompt for app-like experience

### PWA Testing
```bash
# Build PWA
npm run pwa:build

# Preview build
npm run pwa:preview

# Test PWA features
npm run pwa:test
```

## 🖥️ Desktop App Development

The Electron app includes:
- Main and renderer processes
- Secure IPC communication
- Auto-updates
- Native system integration

### Desktop Development
```bash
# Start in development mode
npm run desktop

# Build for distribution
npm run desktop:build

# Package for distribution
npm run desktop:package
```

## 🔒 Authentication & Licensing

### Development Mode
In development, the licensing system is bypassed with demo keys.

### Production Setup
1. Generate hardware fingerprints
2. Create license keys
3. Configure license validation
4. Set up offline validation

## 📦 Package Development

### Adding New Packages
1. Create package directory in `packages/`
2. Add `package.json` with workspace dependencies
3. Configure TypeScript
4. Export functionality from `src/index.ts`

### Updating Shared Packages
1. Modify package source
2. Run `npm run build` in package directory
3. Restart dependent applications

## 🚀 Deployment

### Development Deployment
```bash
# Build all applications
npm run build

# Start production server
npm run start
```

### Production Considerations
- Set `NODE_ENV=production`
- Configure production database
- Set up SSL certificates
- Configure backup systems
- Set up monitoring and logging

## 🐛 Troubleshooting

### Common Issues

#### Database Connection
- Check `DATABASE_URL` in `.env.local`
- Ensure database file exists and is writable
- Check Prisma client generation

#### Build Errors
- Clear `node_modules` and reinstall
- Check TypeScript configuration
- Verify package dependencies

#### Runtime Errors
- Check console logs
- Verify environment variables
- Check database connectivity

### Getting Help

1. Check the [Troubleshooting Guide](../user/troubleshooting.md)
2. Search existing [GitHub Issues](https://github.com/krushikendra/issues)
3. Create a new issue with detailed information
4. Contact the development team

## 📚 Additional Resources

- [Architecture Overview](./architecture.md)
- [API Reference](./api.md)
- [Contributing Guidelines](./contributing.md)
- [Testing Guide](./testing.md)
