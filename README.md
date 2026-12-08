# QuickTest – Mini Online Test App

QuickTest is a full-stack online assessment application built using the MERN stack. It allows students to take timed multiple-choice tests, track their performance, and review their results. Administrators can manage the question bank through a dedicated dashboard.

Live demo:: https://quick-test-frontend.vercel.app/login


## Features

### Student Features
- User registration and secure login.
- Take a timed test consisting of 10 randomly selected multiple-choice questions.
- Navigate between questions using Next and Previous controls.
- View answered and unanswered questions through the question navigation panel.
- Automatically save selected answers.
- Resume an active test after refreshing the page without resetting the timer.
- Receive a warning when only one minute remains.
- Confirm before manually submitting a test, with answered and unanswered question counts.
- Automatic submission when the timer expires.
- View scores, correct answers, incorrect answers, and answer explanations.
- Access previous attempts with scores and submission timestamps.

### Admin Features
- Dedicated administrator dashboard.
- Add new multiple-choice questions.
- Edit existing questions.
- Delete questions.
- Set the correct answer and provide an optional explanation.
- View and manage the question bank.

### UI and Responsiveness
- Responsive interface for desktop, tablet, and mobile.
- Collapsible desktop sidebar with Hide/Show controls.
- Mobile bottom navigation for easy access to Dashboard, History/Question Bank, and Logout.
- Clean dashboard and assessment interface.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| HTTP Client | Axios |
| Icons | Lucide React |

## Project Structure

```text
mini-online-test-app/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/mini-online-test-app.git
cd mini-online-test-app
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `server` directory using `.env.example` as a reference.

```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/mini_online_test
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=AdminPass123!

TEST_DURATION_SECONDS=600
```

Update the MongoDB connection string and JWT secret according to your environment.

The application automatically creates an administrator account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` if an account with that email does not already exist.

**Important:** Change the default administrator credentials before using the application in a public or production environment.

### 3. Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:8000/api/health
```

### 4. Configure the Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:8000/api
```

### 5. Start the Frontend

From the `client` directory:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

## Demo Login Credentials

### Administrator

Use the credentials configured in the backend `.env` file.

| Field | Value |
|---|---|
| Email | `admin@example.com` |
| Password | `AdminPass123!` |

These are the default example values. They work only if you have not changed them and the administrator account was created with these credentials.

### Student

Register a new student account through the application's registration page.

## Initial Setup

Before students can take a test:

1. Log in using the administrator account.
2. Open the Question Bank.
3. Add at least 10 multiple-choice questions.
4. Provide four options for each question.
5. Select the correct answer.
6. Save the questions.

Students can then register, log in, and start their tests.

## Security

- Passwords are hashed using bcryptjs before being stored.
- JWT-based authentication protects private routes.
- Role-based authorization restricts question management to administrators.
- Correct answers and explanations are not included in the question data sent to students during an active test.
- Test deadlines are maintained on the server, so refreshing the browser does not reset the countdown.
- Submission logic prevents an already submitted attempt from being submitted again.

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm install` | Install backend dependencies |
| `npm run dev` | Start development server with Nodemon |
| `npm start` | Start backend server |

### Frontend

| Command | Description |
|---|---|
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build frontend for production |
| `npm run preview` | Preview production build |

## Future Improvements

- Add more question categories and difficulty levels.
- Add pagination and filtering to the question bank.
- Add detailed performance analytics.
- Add deployment and production monitoring.

## Author

Developed as a full-stack web application project using the MERN stack.