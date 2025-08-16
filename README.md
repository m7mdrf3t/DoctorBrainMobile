# DoctorBrain Mobile App

A native mobile application for the DoctorBrain AI-powered medical transcription and analysis platform.

## Features

- **Authentication**: Secure login and signup with Supabase
- **Role-based Access**: Different interfaces for doctors, managers, and admins
- **Patient Management**: Add and manage patient records
- **Audio Recording**: Record and upload patient encounters (coming soon)
- **AI Processing**: Real-time transcription and analysis (coming soon)
- **Offline Support**: Work without internet connection (coming soon)
- **Biometric Authentication**: Secure access with fingerprint/face ID (coming soon)

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Navigation**: React Navigation 6
- **UI**: Custom components with React Native
- **State Management**: React Hooks
- **Authentication**: Supabase Auth with secure storage

## Prerequisites

- Node.js 18+ and npm
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)
- Supabase account and project

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd DoctorBrainMobile
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# API Configuration
EXPO_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

### 3. Database Setup

Ensure your Supabase project has the same database schema as the web application. The mobile app uses the same tables and relationships.

### 4. Run the Application

```bash
# Start the development server
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android

# Run on web (for testing)
npx expo run:web
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components
│   ├── forms/          # Form components
│   └── charts/         # Analytics components
├── screens/            # Screen components
│   ├── auth/           # Authentication screens
│   ├── doctor/         # Doctor dashboard and workflows
│   ├── manager/        # Manager dashboard
│   ├── admin/          # Admin panel
│   └── shared/         # Common screens
├── navigation/         # Navigation configuration
├── services/           # API and business logic
│   ├── api/            # API client and Supabase
│   ├── auth/           # Authentication service
│   ├── storage/        # Local storage
│   ├── audio/          # Audio recording service
│   └── notifications/  # Push notifications
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── constants/          # App constants and configuration
```

## Development Status

### ✅ Completed
- Project setup and configuration
- Authentication system
- Navigation structure
- Basic UI components
- Doctor dashboard
- Type definitions

### 🚧 In Progress
- Patient management screens
- Audio recording functionality
- Offline data sync

### 📋 Planned
- Encounter management
- AI processing integration
- Push notifications
- Biometric authentication
- Analytics and reporting
- Manager and admin features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Security

- All sensitive data is encrypted
- Authentication tokens are stored securely
- API keys are kept in environment variables
- HIPAA compliance features planned

## Support

For issues and questions:
1. Check the documentation
2. Review the web app implementation
3. Open an issue in the repository

## License

This project is licensed under the MIT License.
