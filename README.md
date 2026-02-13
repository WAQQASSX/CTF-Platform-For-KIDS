# CTF Game Platform 🚩

A interactive Capture The Flag (CTF) game platform built with vanilla JavaScript, HTML5, and Firebase for real-time score synchronization across multiple teams.

## Features ✨

- **Multi-Team Support**: Support for 2+ teams competing simultaneously
- **Real-Time Syncing**: Firebase Firestore integration for live score updates
- **Offline Mode**: Continue playing even without internet connection
- **Sound Effects**: Audio feedback for correct/incorrect answers
- **Responsive Design**: Works on desktop and mobile devices
- **Challenge Types**: Support for standard and web-based challenges
- **Hint System**: Progressive hints to guide players
- **Score Tracking**: Automatic point calculation and leaderboard updates

## Project Structure 📁

```
.
├── index.html          # Main HTML file with UI structure
├── game.js             # Game logic, Firebase integration, and handlers
├── README.md           # Project documentation
```

## Getting Started 🚀

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Firebase project (for cloud synchronization)
- Basic understanding of JavaScript

### Installation

1. **Clone or download** this repository
2. **Set up Firebase credentials** (see Security section below)
3. **Include Firebase SDK** in your HTML file
4. **Open `index.html`** in a web browser

### Firebase Setup

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Firestore Database
3. Set security rules for Firestore
4. Get your project credentials from Firebase Console

## Configuration 🔐

### Environment Variables (IMPORTANT!)

**Never commit Firebase credentials directly to GitHub!** Use environment variables instead:

#### Option 1: Environment Variables (.env file)
```bash
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-id
REACT_APP_FIREBASE_APP_ID=your-app-id
```

#### Option 2: Global Variables (for testing only)
Set window-level variables before including `game.js`:
```javascript
window.FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    // ... other config
};
```

### Update game.js
Replace placeholder values in `game.js`:
```javascript
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "YOUR_API_KEY_HERE",
    // ... other settings
};
```

## Usage 🎮

### Starting the Game

1. Open `index.html` in your browser
2. Choose a team (Team 1 or Team 2)
3. Enter your team name
4. Select challenges and attempt to solve them
5. View real-time scores on the leaderboard

### Challenge Format

Each challenge includes:
- **Title**: Challenge name
- **Lore**: Problem description
- **Type**: 'standard' or 'web' challenge
- **Answer**: Expected flag format (e.g., `Flag{flag_text}`)
- **Hint**: Guidance for solving the challenge
- **Points**: Score awarded upon completion

### Answer Format

Flags must match the format: `Flag{your_answer}`

## Game Mechanics 🎯

- **Score System**: Each challenge awards points upon correct answer
- **Attempts Tracking**: Counts number of tries per team per challenge
- **Completion Status**: Visual indicator for completed challenges
- **Sync Indicator**: Shows connection status (Connected/Offline Mode)
- **Real-Time Updates**: Auto-syncs with Firebase when online

## Security ⚠️

### Critical Security Notes

1. **Never commit credentials**: Firebase keys in this repo have been masked
2. **Use environment variables**: Store sensitive data outside version control
3. **Add to .gitignore**: Exclude `.env` files from git
4. **Firebase Rules**: Implement proper Firestore security rules
5. **Hide API Keys**: Consider using a backend server as a middleware

### Recommended .gitignore

```
.env
.env.local
.env.development.local
.DS_Store
node_modules/
*.log
config.json
```

### Firestore Security Rules Example

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /ctf_game/scores {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Browser Compatibility 💻

| Browser | Status |
|---------|--------|
| Chrome  | ✅ Fully Supported |
| Firefox | ✅ Fully Supported |
| Safari  | ✅ Fully Supported |
| Edge    | ✅ Fully Supported |
| IE 11   | ⚠️ Partial Support |

## Dependencies 📦

- **Firebase SDK**: For Firestore database and authentication
- **Web Audio API**: For sound effects
- **Modern CSS3**: For responsive design

## Customization 🛠️

### Adding Challenges

Edit the `challenges` array in `game.js`:

```javascript
{
    id: 3,
    title: "Challenge 3: Your Title",
    lore: "Challenge description",
    hint: "Helpful hint",
    answer: "Flag{your_flag}",
    points: 250,
    type: "standard"
}
```

### Changing Styles

Modify CSS in `index.html` within the `<style>` tag:
```html
<style>
    /* Update colors, fonts, spacing, etc. */
</style>
```

### Customizing Teams

Update `teamNames` and team counts in `game.js`:
```javascript
let teamNames = { 1: "Team 1", 2: "Team 2" };
```

## Troubleshooting 🔧

### Firebase Not Initializing
- ✅ Check if credentials are correct and not masked with placeholders
- ✅ Verify Firebase SDK is loaded before `game.js`
- ✅ Check browser console for error messages

### Scores Not Syncing
- ✅ Verify internet connection
- ✅ Check Firebase Firestore security rules
- ✅ Ensure Firestore database is active in Firebase console

### Audio Not Playing
- ✅ Check if browser allows audio context
- ✅ Verify Web Audio API is supported
- ✅ Check browser console for permission errors

## Contributing 🤝

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Test thoroughly
4. Submit a pull request
5. **Do not commit credentials or sensitive data**

## License 📄

This project is provided as-is. Modify and use as needed for your CTF competitions.

## Credits 🙏

- Built with vanilla JavaScript
- Styled with CSS3
- Powered by Firebase
- Sound effects using Web Audio API

## Support 💬

For issues, questions, or suggestions:
1. Check existing issues in the repository
2. Create a new issue with detailed description
3. Include browser and error information

---

**⚠️ Important Reminder**: This repository has had sensitive Firebase credentials masked. Always protect your API keys and never commit them to version control!
