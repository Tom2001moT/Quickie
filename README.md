# FreshToCook 🐟🍗

**FreshToCook** is a modern, responsive e-commerce web application for ordering fresh meat and seafood. Built with **React**, **TypeScript**, **Tailwind CSS v4**, and **Firebase**, it features a seamless shopping experience for customers and a robust admin panel for store management.

---

## 🚀 Features

### 🛒 Customer Experience
- **Browse Products**: View fresh fish, chicken, and marinated items with real-time availability.
- **Cart Management**: Add items, adjust quantities, and view cost summaries.
- **Micro-Animations**: Engaging UI with hover effects and smooth transitions using Lucide icons.
- **User Authentication**: Secure login and signup via Firebase Auth.
- **Profile Management**: multiple fields including a **Google Maps Location Link** for precise delivery.
- **Responsive Design**: Optimized for both mobile and desktop views using Tailwind CSS.

### 🛡️ Admin Panel
- **Dashboard**: Overview of key metrics (orders, products, users).
- **Product Management**: Add, edit, delete, and toggle availability of products.
- **Order Management**: View orders, update status (Pending -> Delivered), and access customer location links directly.
- **User Management**: Promte users to Admin role or revoke access.

---

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (configured via PostCSS), [Lucide React](https://lucide.dev/) (Icons)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore, Auth, Hosting)
- **State Management**: React Context API
- **Fonts**: [Baloo Tammudu 2](https://fonts.google.com/specimen/Baloo+Tammudu+2)

---

## ⚙️ Setup & Installation

Follow these steps to run the project locally.

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- A Firebase project with Firestore and Auth enabled

### 1. Clone the Repository
\`\`\`bash
git clone https://github.com/Tom2001moT/FreshtoCook.git
cd fresh-to-cook
\`\`\`

### 2. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 3. Configure Environment Variables
Create a \`.env.local\` file in the root directory if needed (mostly for Gemini/AI features if applicable, otherwise Firebase config is in \`services/firebase.ts\`).

### 4. Run Development Server
\`\`\`bash
npm run dev
\`\`\`
Visit \`http://localhost:3000\` (or the port shown in your terminal).

---

## 🔥 Firebase Configuration

The project uses Firebase for:
1.  **Authentication**: Email/Password login.
2.  **Firestore Database**: Stores \`users\`, \`products\`, \`orders\`, \`carts\`, and \`admins\`.
3.  **Hosting**: Deployed to Firebase Hosting.

**Key Files:**
- \`services/firebase.ts\`: Initializes the Firebase app.
- \`services/dataService.ts\`: Handles all database interactions.
- \`firebase.json\`: Hosting configuration.
- \`firestore.rules\`: Database security rules.

### Deploying to Firebase
\`\`\`bash
npm run build
firebase deploy --only hosting
\`\`\`

---

## 📂 Project Structure

\`\`\`
fresh-to-cook/
├── src/                  # Source files (legacy folder, mostly empty now)
├── components/           # Reusable UI components (Navbar, Cards, etc.)
├── context/              # React Context (AuthContext, CartContext)
├── pages/                # Page components (Home, Cart, Login, Admin/*)
├── services/             # API and Database logic (Firebase, DataService)
├── index.css             # Global Tailwind CSS styles
├── App.tsx               # Main application component & Routing
├── types.ts              # TypeScript interfaces
├── vite.config.ts        # Vite configuration
├── postcss.config.js     # PostCSS (Tailwind) configuration
└── ...
\`\`\`

---

## 🎨 Theme & Styling

The app uses a custom font **"Baloo Tammudu 2"** and a vibrant color palette primarily based on **Emerald Green**.

- **Tailwind v4**: Uses the new CSS-first configuration approach (`@theme` in `index.css`).
- **PostCSS**: Handles the Tailwind processing.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your changes (\`git commit -m 'Add some AmazingFeature'\`)
4. Push to the branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request

---

## 📄 License
Distributed under the MIT License.
