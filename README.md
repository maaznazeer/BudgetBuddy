# 💰 BudgetTracker

> **Take control of your finances with a beautiful, modern expense tracking application.**

BudgetTracker is a comprehensive personal finance management tool that helps you track income, expenses, and investments all in one place. Built with modern web technologies, it offers a clean interface, powerful analytics, and secure data storage.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-12.6-orange?style=flat&logo=firebase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?style=flat&logo=tailwind-css)

---

## ✨ Why BudgetTracker?

Managing personal finances can be overwhelming. BudgetTracker simplifies this by providing:

- **📊 Visual Insights** - Beautiful charts and graphs to understand your spending patterns
- **🔒 Bank-Level Security** - Your data is encrypted and protected with Firebase security rules
- **⚡ Real-Time Updates** - See your financial status update instantly as you add transactions
- **📱 Works Everywhere** - Responsive design that looks great on desktop, tablet, and mobile
- **🎯 Complete Tracking** - Monitor salary, freelance income, investments, and expenses in one dashboard

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18 or higher
- **npm** or **yarn** package manager
- A **Firebase account** ([Sign up free](https://console.firebase.google.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a new project in [Firebase Console](https://console.firebase.google.com/)
   - Enable **Authentication** → **Email/Password** provider
   - Create a **Firestore Database** (start in test mode)
   - Copy your Firebase config from Project Settings

4. **Configure environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

5. **Deploy Firestore Security Rules**
   
   Copy the contents of `firestore.rules` to Firebase Console → Firestore → Rules tab and publish.

6. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎯 Key Features

### 📈 Comprehensive Dashboard
- Real-time financial overview
- Income vs Expenses charts
- Category-wise expense breakdown
- Net worth calculation (Investments + Income - Expenses)
- Recent transaction history

### 💼 Income Tracking
- **Salary**: Track monthly salary and bonuses
- **Freelance**: Monitor project payments in USD with PKR conversion
- Status tracking (Received, Pending, Processing)

### 📊 Investment Management
- Track mutual fund investments
- Monitor portfolio value and returns
- Calculate profit/loss automatically
- Support for multiple fund categories

### 💸 Expense Management
- Categorize expenses (Food, Transport, Shopping, etc.)
- Visual category breakdown with pie charts
- Monthly spending analysis
- Daily average calculations

### 🔐 Security Features
- Email verification required
- Strong password validation
- Firestore security rules
- User data isolation
- Input validation and sanitization

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 |
| **UI Components** | Shadcn UI |
| **Authentication** | Firebase Auth |
| **Database** | Firebase Firestore |
| **Charts** | Recharts |
| **Notifications** | Sonner |

---

## 📖 Usage Guide

### Creating Your Account

1. Visit the landing page
2. Click **"Get Started Free"** or **"Sign Up"**
3. Enter your email and create a strong password
4. Check your email for verification link
5. Click the verification link to activate your account
6. Log in and start tracking!

### Adding Your First Transaction

**From Dashboard:**
- Click **"Add Transaction"** button
- Select type (Expense, Salary, Freelance, or Investment)
- Fill in the details and save

**From Individual Pages:**
- Navigate to Salary, Freelance, Expenses, or Mutual Funds
- Click the respective "Add" button
- Fill in the form with all required details

### Understanding Your Dashboard

- **Total Balance**: Income minus expenses
- **Net Worth**: Investments + Income - Expenses
- **Charts**: Visual representation of your financial trends
- **Recent Activity**: Latest 5 transactions across all categories

---

## 🔒 Security

BudgetTracker takes security seriously:

- ✅ **Firestore Security Rules** - Server-side validation and access control
- ✅ **Email Verification** - Required before account activation
- ✅ **Password Requirements** - Minimum 8 characters with complexity rules
- ✅ **Data Isolation** - Users can only access their own data
- ✅ **Input Validation** - Client and server-side validation

See `firestore.rules` for detailed security configuration.

---

## 📁 Project Structure

```
expense-tracker/
├── src/
│   ├── app/                 # Next.js pages
│   │   ├── auth/           # Authentication
│   │   ├── landing/        # Landing page
│   │   ├── expenses/       # Expense tracking
│   │   ├── freelance/      # Freelance projects
│   │   ├── mutual-funds/   # Investment tracking
│   │   ├── salary/         # Salary management
│   │   └── page.tsx        # Dashboard
│   ├── components/         # React components
│   │   ├── layout/        # Layout components
│   │   └── ui/            # UI components (Shadcn)
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   └── lib/               # Utilities
│       ├── firebase.ts    # Firebase config
│       ├── validation.ts  # Input validation
│       └── utils.ts       # Helper functions
├── firestore.rules        # Security rules
└── package.json
```

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

### Deploy to Firebase Hosting

```bash
npm run build
firebase deploy
```

**Important:** Don't forget to:
- Set environment variables in your hosting platform
- Deploy Firestore security rules
- Configure authorized domains in Firebase

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Muhammad Maaz**

- LinkedIn: [@Muhammad Maaz](https://www.linkedin.com/in/maaz-nazeer-672135231/)
- GitHub: [@maaznazeer](https://github.com/maaznazeer)

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Charts powered by [Recharts](https://recharts.org/)

---

**Made with ❤️ for better financial management**
