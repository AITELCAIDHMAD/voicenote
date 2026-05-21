# VoiceNote

A minimalist voice note-taking app built with Expo and React Native. Record voice notes using native Apple speech-to-text, edit them as text, and delete them when you're done.

## Features

- 🎤 **Voice Recording**: Click to start recording and use native Apple speech-to-text
- ✏️ **Edit Notes**: Tap to edit any note as text
- 🗑️ **Delete Notes**: Remove notes you no longer need
- 🌓 **Dark Mode**: Supports both light and dark themes
- 💾 **Auto-Save**: All notes are automatically saved to local storage
- ⏱️ **Timestamps**: See when each note was created

## Setup

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the development server

   ```bash
   npx expo start
   ```

3. Run on iOS

   ```bash
   npm run ios
   ```

   Or scan the QR code with Expo Go on your iOS device.

## Permissions

The app requires:
- **Microphone Access**: To record your voice
- **Speech Recognition**: To transcribe speech to text

These permissions will be requested automatically when you first try to add a voice note.

## How to Use

1. **Add a Voice Note**: Tap the "Add Voice Note" button and start speaking
2. **Stop Recording**: Tap "Stop Recording" when you're done
3. **Edit a Note**: Tap the "Edit" button on any note to edit it as text
4. **Delete a Note**: Tap the "Delete" button and confirm to remove a note

## Tech Stack

- [Expo](https://expo.dev) v54
- [React Native](https://reactnative.dev)
- [expo-speech-recognition](https://docs.expo.dev/versions/latest/sdk/speech-recognition/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [NativeWind](https://www.nativewind.dev) / [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)

## Project Structure

```
src/
├── app/
│   ├── index.tsx       # Main voice notes screen
│   └── _layout.tsx     # App layout
└── types/
    └── index.ts        # TypeScript interfaces
```

## Development Notes

- The app uses native iOS speech recognition APIs through `expo-speech-recognition`
- Notes are persisted locally using `@react-native-async-storage/async-storage`
- The UI is built with Tailwind CSS classes via NativeWind
- Full TypeScript support with proper type definitions
