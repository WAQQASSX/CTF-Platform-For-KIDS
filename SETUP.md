# Setup & Deployment Guide

## Local Development Setup

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- A Firebase account (free tier available)
- A text editor (VS Code recommended)

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/ctf-game.git
cd ctf-game
```

### Step 2: Firebase Setup

1. **Create a Firebase Project**:
   - Go to [firebase.google.com](https://firebase.google.com)
   - Click "Get Started"
   - Create a new project

2. **Enable Firestore Database**:
   - In Firebase Console, go to "Firestore Database"
   - Click "Create Database"
   - Start in test mode (for development)
   - Choose nearest region

3. **Get Your Credentials**:
   - Go to Project Settings (⚙️ icon)
   - Copy your web app credentials

4. **Create `.env.local` file**:
   ```bash
   cp .env.example .env.local
   ```

5. **Add your Firebase credentials to `.env.local`**:
   ```
   REACT_APP_FIREBASE_API_KEY=your_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-id
   REACT_APP_FIREBASE_APP_ID=your-app-id
   ```

### Step 3: Run Locally

1. **Open the file directly**:
   ```bash
   # Windows
   start index.html
   
   # macOS
   open index.html
   
   # Linux
   xdg-open index.html
   ```

2. **Or use a local server** (recommended):
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Python 2
   python -m SimpleHTTPServer 8000
   
   # Using Node.js (with http-server)
   npx http-server
   ```
   Then visit `http://localhost:8000`

### Step 4: Test

- ✅ Test both teams
- ✅ Test all challenges
- ✅ Test hint system
- ✅ Test score syncing (online mode)
- ✅ Test offline mode (disable internet)
- ✅ Test on mobile device

## Firestore Security Rules

For production, update your security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /ctf_game/{document=**} {
      // Only authenticated users can read/write
      allow read, write: if request.auth != null;
      
      // Or allow all during testing (NOT for production)
      // allow read, write: if true;
    }
  }
}
```

Apply these in Firebase Console > Firestore Database > Rules

## Deployment to GitHub Pages (Optional)

### Option 1: Static Hosting via GitHub Pages

1. **Create GitHub account** and fork this repo
2. **Push to GitHub** with your Firebase credentials in `.env.local` (ignored by .gitignore)
3. **Enable GitHub Pages**:
   - Go to repo Settings > Pages
   - Select `main` branch as source
   - Deploy

### Option 2: Other Hosting Services

#### Netlify
1. Connect your GitHub repo
2. Add build command: (leave blank - static site)
3. Publish directory: `/`
4. Set environment variables in Netlify Dashboard

#### Vercel
1. Import your GitHub repo
2. Set environment variables
3. Deploy

#### Firebase Hosting
1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Initialize Firebase:
   ```bash
   firebase init hosting
   ```

3. Deploy:
   ```bash
   firebase deploy
   ```

## Environment Variables Checklist

Before deploying:
- [ ] `.env.local` file is created
- [ ] All Firebase credentials are filled in
- [ ] `.env.local` is in `.gitignore` (don't commit it)
- [ ] `.env.example` serves as documentation
- [ ] No API keys appear in any JavaScript files
- [ ] No credentials in git history

## Troubleshooting

### Firebase Not Connecting
- Check if `.env.local` has correct credentials
- Verify Firestore Database is enabled
- Check Firebase Security Rules allow access
- Look at browser Console (F12) for errors

### Offline Mode Not Working
- Ensure you're connected to internet first
- Enable offline mode by disconnecting network
- Check browser's Application tab for caching

### CORS Issues
- Ensure Firebase domain is whitelisted
- Check Firebase Security Rules
- Test in incognito mode (no cache interference)

## Performance Tips

1. **Use browser cache**: Let index.html cache for better performance
2. **Minify assets**: For production, minify CSS and JS
3. **Content delivery**: Use a CDN for static files
4. **Database queries**: Optimize Firestore document structure

## Monitoring

### Monitor Firebase Usage
1. Go to Firebase Console
2. Check "Usage" tab for costs
3. See "Read/Write" operations
4. Monitor storage usage

### Enable Analytics (Optional)
1. In Firebase Console, enable Google Analytics
2. Track user engagement
3. Monitor game metrics

---

**Need help?** Check [CONTRIBUTING.md](CONTRIBUTING.md) or open an issue!
