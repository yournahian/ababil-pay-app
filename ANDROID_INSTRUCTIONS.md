# Guide to Running Ababil Pay on Android

This project is built with **Vite (React)** and **Capacitor**, which means the Android integration is already fully configured in the codebase. Follow these steps to build and run the application as an Android App on your system.

---

## 🛠️ Step 1: Install Prerequisites

To compile Android apps on Windows, you need the official Android SDK and a Java Development Kit (JDK 17 or higher).

1. **Install Java JDK 17+**:
   - Download JDK 17 or 21 (e.g., [Eclipse Temurin JDK 17](https://adoptium.net/temurin/releases/?version=17)).
   - Set the `JAVA_HOME` environment variable to your JDK installation path (e.g., `C:\Program Files\Eclipse Foundation\jdk-17...`).
   - Add `%JAVA_HOME%\bin` to your system `PATH`.

2. **Install Android Studio**:
   - Download and install [Android Studio](https://developer.android.com/studio).
   - Launch Android Studio and go through the setup wizard to install the **Android SDK**, **Android SDK Build-Tools**, and **Android Emulator**.
   - Set the `ANDROID_HOME` environment variable pointing to your Android SDK location (usually `C:\Users\<YourUsername>\AppData\Local\Android\Sdk`).

---

## 🚀 Step 2: Build and Sync Web Assets

Every time you make changes to the React code, you need to compile the web assets and copy them into the native Android folder:

1. Compile the production React bundle:
   ```bash
   npm run build
   ```
2. Sync the compiled files with Capacitor:
   ```bash
   npx cap sync
   ```

---

## 📱 Step 3: Run the App (Choose Option A or B)

### Option A: Open in Android Studio (Recommended & Easiest)
This is the most reliable way because Android Studio automatically downloads any missing dependencies (like Gradle and the build tools) and handles device connection.

1. Open the project in Android Studio:
   ```bash
   npx cap open android
   ```
2. Once Android Studio finishes syncing the project:
   - Connect your Android phone via USB (make sure **USB Debugging** is enabled in Developer Options), OR start a virtual emulator.
   - Click the green **Run** button (play icon) at the top of Android Studio.
   - The app will compile and install on your device.

---

### Option B: Build the APK via Command Line
If you prefer building a standalone APK directly from your terminal:

1. Navigate to the `android` folder:
   ```powershell
   # If you get a corrupt jar error, running once via Android Studio fixes the wrapper jar automatically.
   # Once Gradle is configured, compile the debug APK:
   .\gradlew.bat assembleDebug
   ```
2. Find your APK:
   - The generated debug APK will be saved at:
     `android/app/build/outputs/apk/debug/app-debug.apk`
   - You can copy this APK directly onto your Android device to install and test it.

---

## 🔍 Troubleshooting

### Corrupt Gradle Wrapper Jar Error
If you see the error:
`Error: Invalid or corrupt jarfile ...\gradle-wrapper.jar`
This is a common Windows issue when binary files are checked in incorrectly.
* **Solution**: Run `npx cap open android` to open the project in Android Studio. Android Studio will automatically regenerate the wrapper jar file and sync Gradle.
