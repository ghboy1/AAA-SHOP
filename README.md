# 📱 AAA Appliance Manager — Mobile App

> **React Native + Expo | 100% Offline | All Data on Phone | WhatsApp Built-in**

A complete Android/iOS app for **AAA Appliance Store**, Adum/Kejetia, Kumasi.  
No server. No hosting. No internet needed after install. Everything lives on the phone.

---

## ✨ What This App Does

| Feature | Description |
|---|---|
| 🔐 Login | Owner & Worker roles — workers only see POS |
| 🛒 POS | Tap products → cart → payment → done in seconds |
| 📦 Inventory | Add/edit products, adjust stock, categories |
| 📊 Dashboard | Revenue, profit, chart, low-stock alerts (owner only) |
| 📈 Reports | Daily/weekly/monthly sales with CSV export |
| 📲 WhatsApp | One tap sends daily summary to any WhatsApp number |
| 🧾 Receipt | Print or share PDF receipt for every sale |
| 📋 Logs | Every sale, stock change, and login is recorded |
| 💾 100% Offline | SQLite on device — works with no internet |

---

## 🚀 Quick Start (Development)

### 1. Install Node.js
Download from [nodejs.org](https://nodejs.org) — install LTS version.

### 2. Install Expo CLI
```bash
npm install -g expo-cli eas-cli
```

### 3. Extract & Install
```bash
cd aaa-mobile
npm install
```

### 4. Run on your phone (Expo Go)
```bash
npx expo start
```
- Install **Expo Go** from Play Store / App Store
- Scan the QR code shown in the terminal
- The app loads on your phone instantly ✅

---

## 📦 Build a Real APK (Install on any Android Phone)

This uses **EAS Build** — Expo's free cloud build service.

### Step 1: Create a free Expo account
Go to [expo.dev](https://expo.dev) → Sign Up (free)

### Step 2: Login from terminal
```bash
eas login
```

### Step 3: Create the project on Expo
```bash
eas build:configure
```
This asks a few questions — answer **Android**, then it creates a project ID.  
Copy the project ID and paste it in `app.json` under `extra.eas.projectId`.

### Step 4: Build APK (preview = installable APK)
```bash
eas build --platform android --profile preview
```
Wait ~5–10 minutes. When done, EAS gives you a **download link** for the `.apk` file.

### Step 5: Install on any Android phone
1. Download the `.apk` on the phone
2. Open it — tap **Install** (allow "Unknown Sources" if asked)
3. Done! The app is now installed like any normal app ✅

### Step 6 (Optional): Push to Play Store
```bash
eas build --platform android --profile production
eas submit --platform android
```

---

## 🍎 Build for iPhone (iOS)

Requires a **Mac** and **Apple Developer Account** ($99/year).

```bash
eas build --platform ios --profile preview
```

For internal testing (TestFlight):
```bash
eas build --platform ios
eas submit --platform ios
```

---

## 📤 Push to GitHub

```bash
git init
git add .
git commit -m "AAA Appliance Manager v1.0"
git remote add origin https://github.com/YOUR_USERNAME/aaa-appliance-manager.git
git push -u origin main
```

Then connect your GitHub repo to EAS for automatic builds:
- Go to expo.dev → your project → GitHub Integration

---

## 👤 Default Login

| Username | Password | Role |
|---|---|---|
| `owner` | `admin123` | Owner/Admin |

> ⚠️ Change this password immediately after first login!

---

## 📲 How WhatsApp Sharing Works

The app opens WhatsApp directly on the phone with the daily summary pre-filled.
No API key needed. Just tap **📲 WhatsApp** and hit Send.

Works with:
- WhatsApp (personal)
- WhatsApp Business

---

## 💾 Data & Backup

All data is stored in **SQLite on the device** at:
```
/data/data/com.aaa.appliancemanager/databases/aaa_appliance.db
```

**To backup:**
- Use the CSV Export in Reports to save sales data
- For full backup, use **Android Backup** or connect phone to PC and copy the app data

**If phone is lost:**
- Install app on new phone
- Log in with owner credentials
- Re-enter products (or restore from CSV)

---

## 📁 Project Structure

```
aaa-mobile/
├── App.js                        ← Entry point
├── app.json                      ← Expo config (name, icon, etc.)
├── eas.json                      ← Build profiles
├── package.json                  ← Dependencies
├── babel.config.js
└── src/
    ├── database/
    │   └── db.js                 ← All SQLite operations
    ├── screens/
    │   ├── LoginScreen.js        ← Login page
    │   ├── DashboardScreen.js    ← Owner dashboard
    │   ├── POSScreen.js          ← Point of Sale
    │   ├── InventoryScreen.js    ← Products & stock
    │   ├── ReportsScreen.js      ← Sales reports + WhatsApp
    │   ├── UsersScreen.js        ← Staff management
    │   ├── ReceiptScreen.js      ← View/print/share receipt
    │   ├── StockLogScreen.js     ← Stock change history
    │   └── CategoriesScreen.js   ← Product categories
    ├── navigation/
    │   └── AppNavigator.js       ← Tab + Stack navigation
    ├── components/
    │   └── SharedComponents.js   ← Reusable UI components
    ├── styles/
    │   └── theme.js              ← Colors, fonts, spacing
    └── utils/
        └── AuthContext.js        ← Login session management
```

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---|---|
| `npm install` fails | Update Node.js to v18 or higher |
| Expo Go can't connect | Phone and laptop must be on same WiFi |
| Build fails on EAS | Run `eas login` again and check `app.json` project ID |
| App crashes on open | Check that `expo-sqlite` plugin is listed in `app.json` |
| WhatsApp not opening | Make sure WhatsApp is installed on the phone |
| Can't install APK | Enable "Install from Unknown Sources" in phone settings |

---

## 📞 Support

Built for **AAA Appliance Store**, Kumasi, Ghana 🇬🇭  
Contact your developer for technical help.

---

*AAA Appliance Manager Mobile — Your shop in your pocket.* 📱✅
