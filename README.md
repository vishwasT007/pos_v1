# 🌾 Krushi Kendra Management Software

A **production-ready, offline-first** management software for agricultural input stores (Krushi Kendras) with comprehensive inventory, billing, and customer management capabilities.

## 🎯 Core Features

- **Product Management** - Complete inventory with batch tracking
- **Dealer & Customer Management** - Ledger and payment tracking
- **Smart Billing** - GST-compliant and informal bills with thermal printing
- **Multi-Counter Support** - LAN-based synchronization
- **Offline-First** - Works without internet, syncs when available
- **Backup & Restore** - Google Drive integration with AES encryption
- **Licensing System** - Hardware-bound licensing for security
- **PWA Support** - Mobile/tablet version for shopkeepers

## 🏗️ Architecture

```
krushi-kendra-app/
├── apps/
│   ├── desktop/     # Electron + React (PC version)
│   ├── pwa/         # React PWA (mobile/tablet)
│   └── server/      # NodeJS + Express (LAN server)
├── packages/
│   ├── ui/          # Shared UI components
│   ├── db/          # Database schema & ORM
│   ├── auth/        # Licensing system
│   ├── backup/      # Google Drive backup/restore
│   ├── billing/     # Billing engine
│   └── utils/       # Shared utilities
└── tests/           # Unit & integration tests
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 9+
- Git

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd krushi-kendra-app

# Install dependencies
npm install

# Start development
npm run dev          # All apps
npm run desktop      # Desktop app only
npm run pwa          # PWA only
npm run server       # LAN server only
```

### Build for Production
```bash
npm run build
```

## 🛠️ Tech Stack

- **Frontend**: React, TailwindCSS, shadcn/ui, Framer Motion
- **Desktop**: Electron
- **Mobile**: React PWA (offline-ready)
- **Backend**: NodeJS + Express
- **Database**: SQLite (single), PostgreSQL (multi-counter)
- **ORM**: Prisma
- **Testing**: Jest + Playwright
- **Build**: Turbo (monorepo)

## 📱 Multi-Counter Setup

### Single Counter
- Uses local SQLite database
- No network configuration required
- Perfect for small shops

### Multi-Counter
- LAN-based server (NodeJS + Express)
- All counters share the same database
- Automatic conflict resolution
- WiFi router setup required

## 🔒 Licensing

- Hardware fingerprint binding
- Per-machine licensing
- Offline validation
- Admin tool for license management

## 💾 Backup & Restore

- AES-256 encryption
- Google Drive integration
- Automatic daily/weekly backups
- One-click restore functionality

## 🧪 Testing

```bash
# Run all tests
npm run test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration
```

## 📚 Documentation

- [User Manual](./docs/user-manual.md)
- [Developer Guide](./docs/developer-guide.md)
- [API Reference](./docs/api-reference.md)
- [Deployment Guide](./docs/deployment.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Contact the development team

---

**Built with ❤️ for Krushi Kendras across India**
