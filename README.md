# Student Fee Payment System

A simple system to handle student fee payments using Stripe, FastAPI, and React.

## Setup Instructions

### Backend

1.  Navigate to `backend` folder:
    ```bash
    cd backend
    ```
2.  Create and activate virtual environment:
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure environment variables in `.env`:
    ```ini
    STRIPE_SECRET_KEY=your_stripe_secret_key
    STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
    DATABASE_URL=sqlite:///./fees.db
    FRONTEND_URL=http://localhost:5173
    ```
5.  Run the backend server:
    ```bash
    uvicorn main:app --reload
    ```

### Frontend

1.  Navigate to `frontend` folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure environment variables in `.env`:
    ```ini
    VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
    VITE_API_URL=http://localhost:8000
    ```
4.  Run the frontend:
    ```bash
    npm run dev
    ```

## Stripe Setup

1.  Create a Stripe account and get your **Test Keys** from the dashboard.
2.  To test webhooks locally:
    - Use the Stripe CLI: `stripe listen --forward-to localhost:8000/api/payments/webhook`
    - Copy the `whsec_...` secret to your backend `.env`.

## Features

- [x] Secure Stripe Checkout integration
- [x] Real-time payment status updates via Webhooks
- [x] Database persistence for all payment attempts
- [x] Responsive React frontend
- [x] Input validation for amount and student details
