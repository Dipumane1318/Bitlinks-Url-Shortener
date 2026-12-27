# BitLinks | SaaS URL Shortener & Analytics Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
</p>

<p align="center">
  <a href="https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/">
    <img src="https://img.shields.io/badge/🚀_LIVE_DEMO-Visit_BitLinks-635BFF?style=for-the-badge" />
  </a>
  <img src="https://img.shields.io/badge/PROJECT-Portfolio-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/STATUS-Active-success?style=for-the-badge" />
</p>

<p align="center">
  <b>Shorten smarter. Track better. Share faster.</b>
</p>

**BitLinks** is a full-stack SaaS URL shortener that transforms long URLs into short, shareable links and provides a dashboard to manage links and understand their performance.

Built using **Next.js, React, Tailwind CSS, and MongoDB**, the platform includes user authentication, custom URL aliases, link expiration, QR code generation, and click analytics.

The project demonstrates practical full-stack development, database integration, authentication, API development, and responsive UI design.

🌐 **Live Demo:** [https://bitlinks-url-shortener-z1vr-ii13swdok-di
pumane1318s-projects.vercel.app/](https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/)

🌐 **Live Demo:** [https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/](https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/)

---

## 🚀 Project Highlights

- **URL Shortening:** Convert long URLs into short, shareable links.
- **Custom Aliases:** Create personalized short URLs.
- **User Authentication:** Register, log in, log out, and manage account details.
- **Dashboard:** Manage links and monitor performance from one place.
- **Click Analytics:** Track clicks, devices, browsers, operating systems, and referrer sources.
- **QR Code Generator:** Generate and download QR codes in PNG and SVG formats.
- **Link Management:** Edit, activate, deactivate, search, filter, and delete links.
- **Expiration Control:** Set expiration dates for shortened URLs.
- **Responsive Design:** Access the application across desktop, tablet, and mobile devices.
- **Dark & Light Mode:** Switch between themes with persistent preferences.

## 📸 Application Screenshots

Add actual project screenshots to the `public/screenshots/` directory.

| Landing Page                                    | Dashboard                                      |
| ----------------------------------------------- | ---------------------------------------------- |
| ![Landing Page](public/screenshots/landing.png) | ![Dashboard](public/screenshots/dashboard.png) |

| Link Management                        | Analytics                                      |
| -------------------------------------- | ---------------------------------------------- |
| ![Links](public/screenshots/links.png) | ![Analytics](public/screenshots/analytics.png) |

| QR Code Generator                                     |
| ----------------------------------------------------- |
| ![QR Code Generator](public/screenshots/qr-codes.png) |

## 🛠️ Technology Stack

| Category       | Technologies              |
| -------------- | ------------------------- |
| Frontend       | Next.js 16, React 19      |
| Styling        | Tailwind CSS v4           |
| Programming    | JavaScript                |
| Database       | MongoDB                   |
| Authentication | bcryptjs, HMAC-SHA256     |
| Charts         | Recharts                  |
| QR Generation  | qrcode                    |
| Icons          | Lucide React              |
| API            | Next.js Route Handlers    |
| Development    | Node.js, npm, Git, GitHub |

## 💡 How BitLinks Works

The application follows a simple workflow:

1. A user enters a long URL.
2. The application validates the URL.
3. A unique short code or custom alias is generated.
4. The shortened URL is saved in MongoDB.
5. When someone visits the short URL, the application checks its status and expiration.
6. The visitor is redirected to the original destination.
7. The application records click information for analytics.

### Application Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[Next.js Application]
    B --> C[Public Pages]
    B --> D[Protected Dashboard]
    B --> E[API Route Handlers]
    B --> F[Short URL Redirect]
    E --> G[Authentication & Validation]
    E --> H[(MongoDB)]
    F --> H
    H --> I[Users Collection]
    H --> J[URL Collection]
    H --> K[Clicks Collection]
    K --> L[Analytics Dashboard]
```

## 📊 Dashboard & Analytics

The dashboard provides an overview of URL performance using actual click records stored in MongoDB.

**Dashboard information includes:**

- Total links created
- Total recorded clicks
- Active links
- Expired links
- Recent links and activity
- Top-performing links

**Analytics include:**

- Click activity over time
- Device breakdown
- Browser statistics
- Operating system information
- Referrer sources
- Date filters: 7 days, 30 days, 90 days, and all time

Unique visitor estimates use anonymized visitor hashes rather than displaying raw visitor IP addresses.

## 🔐 Authentication & Security

BitLinks includes several security measures:

- Password hashing using bcryptjs.
- Signed session cookies using HMAC-SHA256.
- HTTP-only cookies with appropriate production security settings.
- Constant-time signature verification.
- URL protocol validation for HTTP and HTTPS.
- Reserved alias protection.
- Server-side database credentials.
- Anonymized visitor identifiers for analytics.

## 📁 Project Structure

```text
bitlinks/
├── app/
│   ├── api/
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── generate/
│   │   └── links/
│   ├── dashboard/
│   │   ├── analytics/
│   │   ├── links/
│   │   ├── profile/
│   │   ├── qr-codes/
│   │   └── settings/
│   ├── login/
│   ├── register/
│   ├── shorten/
│   ├── [shorturl]/
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
├── lib/
│   ├── auth.js
│   ├── mongodb.js
│   ├── user-agent.js
│   └── validators.js
├── public/
│   └── screenshots/
├── next.config.mjs
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 20.9 or later
- npm
- MongoDB database or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Dipumane1318/Bitlinks-Url-Shortener.git
```

### 2. Navigate to the project

```bash
cd Bitlinks-Url-Shortener
```

If your Next.js application is inside a nested `bitlinks/` directory, navigate into that directory before continuing.

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the Next.js application root:

```env
MONGO_URI=your_mongodb_connection_string
NEXT_PUBLIC_HOST=http://localhost:3000
AUTH_SECRET=your_long_random_session_secret
```

Replace the placeholder values with your own configuration.

### 5. Start the development server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### 6. Create a production build

```bash
npm run build
npm run start
```

## 🔗 API Overview

| Method | Endpoint                    | Purpose                     |
| ------ | --------------------------- | --------------------------- |
| POST   | `/api/generate`             | Create a shortened URL      |
| POST   | `/api/auth/register`        | Register a user             |
| POST   | `/api/auth/login`           | Authenticate a user         |
| POST   | `/api/auth/logout`          | End a session               |
| GET    | `/api/auth/me`              | Get current user            |
| PATCH  | `/api/auth/me`              | Update user profile         |
| POST   | `/api/auth/change-password` | Change password             |
| GET    | `/api/links`                | Retrieve and filter links   |
| GET    | `/api/links/[id]`           | Get individual link details |
| PATCH  | `/api/links/[id]`           | Update a link               |
| DELETE | `/api/links/[id]`           | Delete a link               |
| GET    | `/api/analytics`            | Retrieve click analytics    |

## 🗄️ Database Design

BitLinks uses MongoDB with three main collections:

| Collection | Responsibility                                 |
| ---------- | ---------------------------------------------- |
| `users`    | Stores user accounts and preferences           |
| `url`      | Stores shortened URLs and their configurations |
| `clicks`   | Stores click events and analytics information  |

## ☁️ Deployment

The application is deployed on Vercel and available at:

- **Live Demo:** [https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/](https://bitlinks-url-shortener-z1vr-ii13swdok-dipumane1318s-projects.vercel.app/)

General deployment process:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Configure MongoDB Atlas network access.
5. Deploy the application.
6. Verify authentication, URL redirection, and analytics in production.

**Important:** Never upload `.env.local`, database credentials, or authentication secrets to GitHub.

## 🎯 What I Learned From This Project

Through building BitLinks, I worked on:

- Developing a full-stack application using Next.js and React.
- Building REST-style APIs using Next.js Route Handlers.
- Integrating MongoDB for persistent data storage.
- Implementing authentication and password hashing.
- Managing protected routes and user sessions.
- Designing responsive SaaS dashboards.
- Implementing URL validation and redirection.
- Collecting and aggregating click analytics.
- Generating QR codes and managing downloadable files.
- Organizing application code into reusable components and utilities.

## 🔮 Future Improvements

- Custom domain support.
- Email-based password recovery.
- CSV analytics export.
- Advanced rate limiting.
- Geographic analytics.
- Team workspaces and link sharing.

## 👨‍💻 Author

**Dipak Mane**

Computer Engineering | Full-Stack Developer

- **GitHub:** [Dipumane1318](https://github.com/Dipumane1318)
- **LinkedIn:** [Dipak Mane](https://linkedin.com/in/dipak-mane-b11abb318/)
- **LeetCode:** [Dipak_1318](https://leetcode.com/u/Dipak_1318/)

---

⭐ If you find this project useful, consider giving it a star on GitHub.

**Built with passion and a focus on practical full-stack development.**
