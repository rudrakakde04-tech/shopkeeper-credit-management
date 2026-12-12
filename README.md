# Shopkeeper Credit Management (Shop CRM)

A Progressive Web App (PWA) designed to help shopkeepers and small retail businesses digitize customer credit (*udhaar*) tracking, manage transaction histories, and streamline customer relationship management with real-time cloud synchronization.

🌐 **Live Website:** [shopkeeper-credit-management]([https://shopkeeper-credit-management.web.app/index.html](https://shopkeeper-credit-management.web.app/login.html))

## 🚀 Features

* **Customer Credit & Transaction Tracking:** Easily record, view, and manage customer balances, credits, and repayments through the main interface (`index.html`, `main.js`).
* **Progressive Web App (PWA) Support:** Installable on mobile and desktop devices with offline capabilities powered by a Service Worker (`sw.js`) and Web App Manifest (`manifest.json`).
* **User Authentication:** Secure login (`login.html`), new shopkeeper registration (`signup.html`), and password recovery (`forgot-password.html`) backed by Firebase Authentication (`auth.js`).
* **Real-Time Cloud Sync:** Instant data storage and cross-device synchronization using Firebase (`firebase-config.js`).
* **Automated CI/CD Deployment:** Pre-configured GitHub Actions workflow (`.github/workflows`) for automatic deployment to Firebase Hosting (`firebase.json`).

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3 (`style.css`), Vanilla JavaScript (ES6+)
* **PWA:** Service Workers (`sw.js`), Web App Manifest (`manifest.json`)
* **Backend / BaaS:** Firebase (Authentication, Cloud Firestore/Database, Hosting)
* **DevOps:** GitHub Actions

## 📂 Project Structure

```text
├── .github/workflows/    # Automated Firebase Hosting deployment workflows
├── .firebaserc           # Firebase project alias configuration
├── auth.js               # Authentication logic (Login, Signup, Password Reset)
├── firebase-config.js    # Firebase SDK initialization and configuration
├── firebase.json         # Firebase Hosting configuration
├── forgot-password.html  # Password recovery page
├── icon.svg              # Vector app icon
├── index.html            # Main Shop CRM & credit management dashboard
├── login.html            # User login page
├── logo.png              # Application logo
├── main.js               # Core logic for credit tracking and customer management
├── manifest.json         # PWA manifest for mobile/desktop installation
├── signup.html           # New user registration page
├── style.css             # Global stylesheet
└── sw.js                 # Service worker for caching and offline support
