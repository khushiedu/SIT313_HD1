# DEV@Deakin

## Configure Firebase

1. Create a Firebase project and register a web app.
2. In Firebase Console, create a Cloud Firestore database.
3. Copy `.env.example` to `.env` in the project root.
4. In Firebase project settings, copy the web app's API key, auth domain, project ID, and app ID into the matching `VITE_FIREBASE_*` values in `.env`.
5. Configure Firestore access rules for the app before testing registration or login. Do not publish rules that allow unrestricted access to user records.

The app reads and writes account records in the Firestore `users` collection. It saves bcrypt password hashes, never the plain-text passwords.

## Run locally

1. Install dependencies with `npm install`.
2. Start the app with `npm run dev`.

Keep `.env` private; it is ignored by Git.
