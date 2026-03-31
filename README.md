# Mini-LMS Premium 🎓

This is a modern and fast Learning Management System mobile app built using React Native and Expo.
It has a clean UI, smooth performance, and useful features like notifications and offline support.

##  Features
- Clean UI/UX: Simple and modern card-based design with smooth animations
- Profile Storage: User data and profile image are saved securely
- Image Picker: You can change your profile picture from your phone gallery
- Course List: Fast course listing with search, filter, and bookmark options
- Learning Screen: Easy-to-read lessons with progress tracking
- Offline Support: Shows network status when internet is off
- Notifications: Reminds users if they are inactive



##  Tech Stack
- Framework: React Native (Expo)
- State Management: Redux Toolkit
- Storage: AsyncStorage & SecureStore
- Navigation: React Navigation
- API Calls: Axios
- Media: Expo Image Picker
##  Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/RajanEq29/Mini-LMS.git
   cd Mini-LMS
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npx expo start
   ```

4. **Run on a device/emulator**:
   - Scan the QR code with the **Expo Go** app (Android) or Camera app (iOS).
   - Press `a` for Android Emulator or `i` for iOS Simulator.

##  Architectural Decisions

- Redux Toolkit is used to handle API calls and app logic
- Design system keeps colors and spacing consistent
- FlatList is used for better performance in course lists
- SecureStore is used for sensitive data
- AsyncStorage is used for normal app data
##  Known Issues/Limitations

- Notifications: Remote notifications need a development build (not supported in Expo Go)
- Enrollment: Course enrollment is just for demo (not real backend)



