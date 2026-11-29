# Subscription Tracker

A full-stack subscription management platform that helps users stay on top of recurring payments, avoid missed renewal deadlines, and manage shared subscriptions.

Built with React, TypeScript, Node.js, Express, and MongoDB, the application combines subscription management with automated email reminders, family sharing, and AI-powered assistance.

## Features

### Subscription Management
- Add and manage personal subscriptions.
- Keep track of subscription details and renewal deadlines.
- Manage recurring subscription information in one place.

### Automated Email Reminders
- Receive automated email reminders about upcoming subscription deadlines.
- Stay informed about renewals and reduce the risk of missing payment dates.

### Family Sharing
- Share subscription information with family members.
- Make it easier to manage subscriptions collaboratively.

### AI Assistant
- AI-powered assistant for subscription-related support.
- Provides an additional way to interact with subscription information.

### Receipt Scanner
- Upload subscription receipts for text extraction.
- Uses Tesseract.js for Optical Character Recognition (OCR).
- Reduces the need to manually enter information available on receipts.

## Technology Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Redux Toolkit
- TanStack Query
- React Router
- React Hook Form
- Zod

### Backend
- Node.js
- Express 5
- MongoDB
- Mongoose

### Supporting Technologies
- JWT and bcrypt for authentication-related functionality
- Axios for HTTP requests
- Tesseract.js for receipt OCR
- Node Cron and Upstash Workflow for scheduled and workflow-related processing
- Nodemailer and Resend for email functionality
- Redis for caching and related data operations
- Groq SDK for AI integration
- Arcjet for application security

## Architecture

The application uses a separate frontend and backend architecture:

- **Frontend:** React and TypeScript application built with Vite.
- **Backend:** Node.js and Express API.
- **Database:** MongoDB with Mongoose for data modelling.

## Getting Started

### Prerequisites
- Node.js
- npm
- MongoDB

### Installation

Clone the repository:

```bash
git clone https://github.com/Malik825/subscription_tracker.git
cd subscription_tracker
```

Install dependencies in the frontend and backend directories:

```bash
npm install
```

```bash
cd backend
npm install
```

> Update the directory names and installation commands to match the actual repository structure.

### Environment Variables

Configure the required environment variables for the frontend and backend.

These may include database connection details, authentication secrets, email service credentials, and AI service credentials, depending on the integrations enabled in your configuration.

Never commit private credentials or API keys.

### Running Locally

Start the backend using its development script:

```bash
npm run dev
```

Start the frontend from its own directory:

```bash
npm run dev
```

### Production Build

Build the frontend:

```bash
npm run build
```

## Project Goals

Subscription Tracker explores practical ways to make recurring subscription management easier through automation, collaborative features, and AI-assisted functionality.

It brings together frontend engineering, backend API development, database management, scheduled tasks, email automation, and OCR in one application.
