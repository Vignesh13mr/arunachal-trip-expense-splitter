# 🏔️ Arunachal Trip Expense Splitter

A full-stack web application that helps groups of friends manage shared travel expenses, calculate individual contributions, track balances, and determine who needs to pay whom.

🌐 **Live Demo:** https://arunachal-trip-expense-splitter.onrender.com

💻 **GitHub Repository:** https://github.com/Vignesh13mr/arunachal-trip-expense-splitter

---

## 📌 About the Project

Managing expenses during group trips can become confusing when multiple people pay for different things.

The Arunachal Trip Expense Splitter simplifies this process by allowing users to:

- Create and manage a trip.
- Add participants.
- Record shared expenses.
- Select who paid for each expense.
- Choose which participants share each expense.
- Automatically calculate individual shares and balances.
- Generate suggested settlements to minimize the number of payments.

The application uses a Node.js backend and MongoDB database to store trip information persistently.

## ✨ Features

### 1. Trip Management
- Create a trip.
- Rename an existing trip.
- Store trip information in MongoDB.

### 2. Participant Management
- Add participants with their names and email addresses.
- View all participants.
- Delete participants who are not associated with existing expenses.
- Prevent deletion of participants involved in recorded expenses.

### 3. Expense Management
- Add expenses with a title and amount.
- Select the person who paid.
- Select participants who share the expense.
- Delete expenses.
- Automatically recalculate balances after changes.

### 4. Accurate Expense Splitting
- Equal splitting among selected participants.
- Supports decimal amounts and exact paisa calculations.
- Distributes leftover paise fairly when an amount cannot be divided equally.

### 5. Balance Calculation
The application calculates:

- Total trip expenses.
- Amount paid by each participant.
- Fair share of each participant.
- Net balance of each participant.

### 6. Suggested Settlements
The application generates suggested payments between participants to settle outstanding balances while reducing unnecessary transactions.

### 7. Persistent Database
Trip details, participants, and expenses are stored in MongoDB, so information remains available after refreshing the browser.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework and API routes |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modelling |
| Git & GitHub | Version control and source code hosting |
| Render | Application deployment |

---

## ⚙️ How Expense Calculation Works

The application uses integer paise instead of floating-point rupee calculations to improve monetary accuracy.

### Example

Suppose three friends share an expense of ₹100.

₹100 = 10,000 paise.

10,000 ÷ 3 = 3,333 paise with 1 paise remaining.

The application distributes the remainder:

| Participant | Share |
|---|---:|
| Aarav | ₹33.34 |
| Bhavya | ₹33.33 |
| Charan | ₹33.33 |
| **Total** | **₹100.00** |

### Net Balance

Net Balance = Amount Paid − Fair Share

- Positive balance: The participant should receive money.
- Negative balance: The participant owes money.
- Zero balance: The participant is settled.

The settlement algorithm matches participants who owe money with participants who should receive money to generate suggested transfers.

---

## 🚀 Installation and Local Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account

### Step 1: Clone the Repository

```bash
git clone https://github.com/Vignesh13mr/arunachal-trip-expense-splitter.git
```

### Step 2: Navigate to the Project Folder

```bash
cd arunachal-trip-expense-splitter
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root directory.

Copy the contents of `.env.example` and add your MongoDB connection string.

```env
MONGODB_URI=your_mongodb_connection_string
```

Never upload your `.env` file or expose database credentials publicly.

### Step 5: Start the Application

```bash
npm start
```

### Step 6: Open the Application

Visit:

http://localhost:3000

**Important:** Access the application through the Node.js server rather than opening `public/index.html` directly.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server and database status |
| POST | `/api/trips` | Create a trip |
| GET | `/api/trips/:tripId` | Retrieve trip details and balances |
| PATCH | `/api/trips/:tripId` | Rename a trip |
| POST | `/api/trips/:tripId/participants` | Add a participant |
| DELETE | `/api/trips/:tripId/participants/:participantId` | Delete an unused participant |
| POST | `/api/trips/:tripId/expenses` | Add an expense |
| DELETE | `/api/trips/:tripId/expenses/:expenseId` | Delete an expense |
| GET | `/api/trips/:tripId/summary` | Retrieve balances and suggested settlements |

---

## 📁 Project Structure

```text
arunachal-trip-expense-splitter/
│
├── models/
│   └── Trip.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

### Main Components

- `server.js` – Express server, API endpoints, expense calculations and settlement logic.
- `models/Trip.js` – MongoDB schema for trips, participants and expenses.
- `public/index.html` – Frontend structure.
- `public/style.css` – Application styling.
- `public/app.js` – Frontend interactions and API communication.
- `.env.example` – Example environment configuration.

---

## 🌐 Deployment

The application is deployed using Render, with MongoDB Atlas as the cloud database.

**Live Application:** https://arunachal-trip-expense-splitter.onrender.com

---

## ⚠️ Current Limitations

- One trip is stored per browser profile.
- Authentication and user accounts are not implemented.
- Shareable trip links and role-based permissions are not available.
- Real-time synchronization between multiple users is not implemented.
- Expenses are split equally among the selected participants.
- Automated itemized bill splitting and GST calculations are not currently supported.

---

## 🔮 Future Improvements

Possible future enhancements include:

- User authentication and individual accounts.
- Shareable trip links.
- Real-time collaboration between participants.
- Unequal expense splitting.
- Itemized restaurant bills and automatic GST calculations.
- Payment tracking and UPI integration.
- Exporting expense reports.

---

## 👨‍💻 Author

**Vignesh**

B.Tech Computer Science and Engineering Student

Developed as a full-stack web development project.

---

⭐ If you find this project useful, consider giving the repository a star!
