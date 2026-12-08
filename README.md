# Digital Notice Board System

A complete, modern, responsive **Digital Notice Board System** built as a 5th-semester Computer Science & Engineering (CSE) Software Engineering and Project Management project using **React.js, Vite, Tailwind CSS, and Firebase** (Authentication, Cloud Firestore, Storage, and Hosting).

---

## Project Objective

Replace traditional paper-based college notice boards with a centralized, real-time, eco-friendly digital platform where administrators can publish verified announcements and students/users can view, search, filter, sort, and download notices anytime from any device.

---

## Key Features

- **Home Page**: Project title, welcome overview, live updating date & time clock, live board summary counters, Urgent/Important notices highlight, Latest College Announcements, and 7 category channels.
- **User Authentication**: Registration (`Full Name`, `Email`, `Password`, `Confirm Password`), Login, Logout, Forgot Password (`sendPasswordResetEmail`), input validation, persistent sessions, and automatic Firestore profile creation (`role: "user"`).
- **User Dashboard** (`/student` / `/dashboard`): Read-only access to published active notices, latest announcements, urgent highlights, category browsing, keyword search (title & description), category/priority/date filters, publication date sorting (Latest / Oldest), PDF downloads, and image previews.
- **Admin Dashboard** (`/admin`): Role-protected (`role: "admin"` in Firestore) console to view Total Notices, Active Notices, Expired Notices, Urgent Notices, and Total Registered Users; add, edit, and delete notices; upload PDFs & images to Firebase Storage; manage attachments; toggle Active/Expired status; and review Contact feedback.
- **Notice Categories**:
  1. College Announcements
  2. Examination Notices
  3. Events and Workshops
  4. Placement Notifications
  5. Department Notices
  6. General Announcements
  7. Holiday Notices
- **Security**: Role-based Firestore & Storage security rules (`firestore.rules`, `storage.rules`) ensuring users cannot self-assign `admin` or modify notices.

---

## Firestore Database Structure

### 1. `users` Collection (Document ID = Firebase Auth `uid`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `uid` | `string` | Firebase Auth UID |
| `fullName` | `string` | Full name of user or admin |
| `email` | `string` | Email address |
| `role` | `string` | `'user'` (default on signup) or `'admin'` |
| `department` | `string` | Academic department |
| `createdAt` | `timestamp` | Account creation timestamp |

### 2. `notices` Collection (Auto-generated Document ID)
| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | `string` | Notice headline |
| `description` | `string` | Full notice description |
| `category` | `string` | One of the 7 notice categories |
| `publishedDate` | `string` | `YYYY-MM-DD` publication date |
| `expiryDate` | `string` | `YYYY-MM-DD` expiry date |
| `priority` | `string` | `'High'`, `'Medium'`, or `'Low'` |
| `status` | `string` | `'Active'` or `'Expired'` |
| `attachmentURL` | `string` | Download URL (Firebase Storage or external link) |
| `attachmentName` | `string` | Display filename for attachment |
| `attachmentType` | `string` | MIME type for image/PDF rendering |
| `createdBy` | `string` | Issuer name/email |
| `createdAt` | `timestamp` | Creation timestamp |
| `updatedAt` | `timestamp` | Last update timestamp |

### 3. `feedback` Collection
Stores Contact Page submissions (`name`, `email`, `department`, `subject`, `message`, `createdAt`).

### Live and preview notice data

The public notice board reads the `notices` collection where `status` is exactly `"Active"`.
If that read is denied or returns no active documents, public/student pages show clearly labeled
preview notices so the dashboard is usable; preview notices are not written to Firestore.

To load real notices, publish `firestore.rules` to the project selected in `.firebaserc`:

```powershell
firebase.cmd login
firebase.cmd deploy --only firestore:rules
```

Then sign in with an admin account and create notices from the Admin Dashboard. Use `status: "Active"`
and a non-expired `expiryDate`; `priority: "High"` increments urgent counts. Recent and unread
counts are based on notices created within the last 48 hours and whether the current browser has
marked them as read.

---

## Local Installation & Running

1. **Install dependencies**:
   ```powershell
   npm.cmd install
   ```
2. **Environment variables**:
   Ensure `.env` exists in the project root with your `VITE_FIREBASE_*` keys (see `.env.example`).
3. **Start the development server**:
   ```powershell
   npm.cmd run dev
   ```
4. **Build for production**:
   ```powershell
   npm.cmd run build
   ```

---

## Firebase Console Setup & Admin Assignment

1. **Enable Authentication**: Firebase Console → **Authentication → Sign-in method → Enable Email/Password**.
2. **Create Firestore Database**: Firebase Console → **Firestore Database → Create database** (Production mode).
3. **Enable Storage (for PDF/Image uploads)**: Firebase Console → **Storage → Get started**.
4. **Deploy Security Rules**:
   - Paste `firestore.rules` into **Firestore Database → Rules → Publish** (or run `firebase.cmd deploy --only firestore:rules`).
   - Paste `storage.rules` into **Storage → Rules → Publish** (or run `firebase.cmd deploy --only storage`).
5. **Assign Admin Access**:
   - Register your account through the website's **Register** tab (`/login`).
   - Open **Firebase Console → Firestore Database → `users` → `{your-uid}`**.
   - Change the `role` field from `"user"` to `"admin"`.
   - Sign in on the **Admin Login** tab (`/login` or `/admin-login`) to access `/admin`.
# Digital-notice-board
