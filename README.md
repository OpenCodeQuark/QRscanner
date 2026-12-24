# ScanivoQR - Professional QR Code Scanner

A modern, feature-rich QR code and barcode scanner built with React Native. Scan QR codes, save history, and interact with multiple content types including URLs, emails, phone numbers, Wi-Fi networks, and more.

Version: **1.0.6 (Build 7)** · React Native 0.79.2 · Public repository

This project is a fork of [i-nirbhay10/ScanivoQR](https://github.com/i-nirbhay10/ScanivoQR), originally developed by [i-nirbhay10](https://github.com/i-nirbhay10). Maintained by OpenCodeQuark.

## ✨ Features

### Core Scanning
- **Fast QR/Barcode Recognition** - Instant scanning with ML Kit barcode scanning
- **Multi-Format Support** - Detects 9+ content types automatically
- **Gallery QR Scanning (Android)** - Select an image or screenshot using the system picker; QR decoding happens on-device without broad storage permissions.
- **Flashlight Control** - Built-in torch support for low-light scanning
- **Live Camera Feed** - Real-time native camera preview with a simple framing guide

### Content Type Detection
Automatically detects and handles:
- 🌐 Website URLs
- 📧 Email Addresses  
- 📞 Phone Numbers
- 💬 SMS Messages
- 📶 Wi-Fi Networks
- 👤 Contact Cards (vCard)
- 📍 GPS Locations
- 📅 Calendar Events
- 📝 Plain Text

### Smart Actions
Context-aware action buttons based on scanned content:
- **URLs** → Open in browser
- **Emails** → Compose email
- **Phone** → Make call
- **SMS** → Send message
- **Location** → Open in maps
- **Text** → Copy to clipboard

### History Management
- Automatic scan history with duplicate detection
- Search and filter capabilities
- Date-organized entries
- Clear individual items or entire history
- 500-item limit with automatic cleanup

### Customization
- **Theme Support** - Dark, Light, and System themes with persistence
- **Sound Effects** - Optional scan success sounds
- **Haptic Feedback** - Customizable vibration patterns
- **Explicit Actions** - Links and payments open only after a user action

### User Experience
- Minimal light, dark and system themes
- Smooth animations and transitions
- Responsive design using dimensional scaling
- Toast notifications for user feedback
- Comprehensive help and privacy documentation

## 📱 Screenshots

_Screenshots coming soon_

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- React Native development environment set up
- Android Studio (for Android) or Xcode (for iOS)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/OpenCodeQuark/QRscanner.git
cd QRscanner
```

2. **Install dependencies**
```bash
npm install
```

3. **Install iOS pods** (iOS only)
```bash
cd ios && pod install && cd ..
```

4. **Run the app**

For Android:
```bash
npm run android
```

For iOS:
```bash
npm run ios
```

## 🏗️ Project Structure

```
ScanivoQR/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── AppHeader.jsx
│   │   ├── HistoryHeader.jsx
│   │   └── ToastNotification.jsx
│   ├── navigation/        # Navigation configuration
│   │   ├── RootNavigator.jsx
│   │   ├── MainTabs.jsx
│   │   └── ScanStack.jsx
│   ├── screens/          # App screens
│   │   ├── ModernScannerScreen.jsx
│   │   ├── ScanResultScreen.jsx
│   │   ├── HistoryScreen.jsx
│   │   ├── SettingsScreen.jsx  
│   │   ├── AboutScreen.jsx
│   │   ├── HelpScreen.jsx
│   │   └── PrivacyPolicyScreen.jsx
│   ├── theme/            # Theming and colors
│   │   ├── ThemeContext.js
│   │   └── colors.js
│   └── utils/            # Utility functions
│       ├── camera.js
│       ├── feedback.js
│       ├── laser.js
│       ├── historyStorage.js
│       ├── settingsStorage.js
│       └── qrTypeDetector.js
├── android/              # Android native code
├── ios/                  # iOS native code
└── App.tsx              # App entry point
```

## 🔧 Configuration

### Camera Permissions

Camera permission is required for live scanning. Android gallery scanning works without camera permission, using the system image picker and no broad media/storage permission.

**Android**: Permissions are declared in `AndroidManifest.xml`
**iOS**: Camera usage description is in `Info.plist`

### Settings Persistence

All user preferences are stored locally using AsyncStorage:
- Theme selection (Dark/Light/System)
- Sound on/off
- Vibration on/off
- Explicit actions for scanned links

### History Storage

Scan history is stored locally with:
- Maximum 500 items
- Automatic duplicate detection
- Instant search and filter
- Complete privacy (no cloud sync)

## 📦 Dependencies

### Core
- `react-native` (0.79.2)
- `react` (19.0.0)
- `@react-navigation/native` (7.0.14)
- `@react-navigation/bottom-tabs` (7.2.0)
- `@react-navigation/stack` (7.1.1)

### Camera & Scanning
- `react-native-vision-camera` (4.7.3)
- VisionCamera native CodeScanner and Android ML Kit for gallery images

### UI & Styling
- `react-native-vector-icons` (10.3.0)
- `react-native-reanimated` (3.17.0)
- `react-native-responsive-dimensions` (3.1.1)

### Utilities
- `@react-native-async-storage/async-storage` (2.2.0)
- `@react-native-clipboard/clipboard` (1.16.3)
- `react-native-device-info` (15.0.1)
- `react-native-sound` (0.13.0)

## 🎨 Theming

The app supports three theme modes:
- **Dark** - Muted dark theme with teal accents
- **Light** - Clean light theme for daytime use
- **System** - Automatically follows device preference

Themes persist across app restarts and update dynamically.

## 🧪 Testing

```bash
npm test
```

_Note: Test suite is currently minimal. Contributions welcome!_

## 🛠️ Development

### Linting
```bash
npm run lint
```

### Code Formatting
Uses Prettier with configuration in `.prettierrc.js`

## 📝 License

Public source repository; no additional license is granted by this README. Respect the original project's licensing and copyright.

## 👥 Authors

- Original developer: [i-nirbhay10](https://github.com/i-nirbhay10)
- Maintainer: [OpenCodeQuark](https://github.com/OpenCodeQuark)

## 🆘 Support

For help and support:
- Check the in-app Help screen
- Review the Privacy Policy
- Project: https://github.com/OpenCodeQuark/QRscanner
- Website: https://OpenCodeQuark.org

## 🗺️ Roadmap

Planned features:
- [ ] QR code generation
- [ ] Batch scanning
- [ ] History export (CSV/JSON)
- [x] Gallery image scanning (Android)
- [ ] Analytics dashboard
- [ ] Custom QR styling

## 📄 Changelog

### Version 1.0.6 (December 2026)
- Dynamic release metadata, certificate diagnostics, Android API 36 target
- Cleaner scanner, result, history and settings UI; safer local history and QR actions

### Version 1.0.5 (December 2026)
- Native camera scanner and softer UI

### Version 1.0.4 (December 2026)
- UPI QR handoff with explicit review and improved scan history
- Remove unowned links and correct privacy statements
- Android/iOS version synchronization and CI verification

### Version 0.0.1 (February 2026)
- Initial release
- Core QR/barcode scanning
- History management
- Theme support
- Settings persistence
- Multi-type detection

---

Made with ❤️ using React Native
