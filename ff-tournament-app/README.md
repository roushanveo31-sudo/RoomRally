# Free Fire Tournament Mobile App

This repository contains the full source code for the Free Fire Tournament mobile application, a full-stack solution built with React Native and Supabase.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup and Installation](#setup-and-installation)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Configure Supabase](#2-configure-supabase)
  - [3. Configure Environment Variables](#3-configure-environment-variables)
  - [4. Install Dependencies](#4-install-dependencies)
  - [5. Run the Migrations](#5-run-the-migrations)
  - [6. Deploy Edge Functions](#6-deploy-edge-functions)
- [Running the App](#running-the-app)
- [Building the Android APK](#building-the-android-apk)
- [Security Checklist](#security-checklist)
- [Test Accounts](#test-accounts)

---

## Features

- **Player Management**: User registration (ff_uid/mobile + password) and profiles.
- **Tournament System**: Admins can create, manage, and publish tournaments. Players can view and join tournaments.
- **Payment Integration**: Secure entry fee payments using Razorpay Checkout.
- **Real-time Functionality**: Live updates for tournament status, room details, and chat, powered by Supabase Realtime.
- **Chat**: Global and per-tournament chat rooms.
- **Admin Panel**: A dedicated interface for admins to manage the platform.
- **Winnings & Payouts**: Systems for awarding winners and tracking player earnings.

## Tech Stack

- **Frontend**: React Native (Expo) with TypeScript
- **Backend**: Supabase (Postgres, Auth, Storage, Realtime, Edge Functions)
- **Payments**: Razorpay
- **Styling**: React Native StyleSheet (easily extendable with libraries like TailwindRN)
- **Navigation**: React Navigation

## Project Structure

```
.
├── V1__init_schema.sql         # Initial DB schema
├── V2__seed_admin.sql          # Admin user seeding script
├── V3__auth_functions.sql      # DB functions for auth
├── V4__payment_functions.sql   # DB functions for payments
├── V5__winnings_functions.sql  # DB functions for winnings
├── ff-tournament-app/          # React Native app source
│   ├── src/
│   │   ├── api/                # Supabase client config
│   │   ├── components/         # Reusable UI components
│   │   ├── navigation/         # Navigation logic
│   │   ├── screens/            # App screens
│   │   └── ...                 # Other app directories
│   ├── .env.example            # Environment variable template
│   └── ...
└── supabase/
    └── functions/              # Supabase Edge Functions
        ├── create-payment-order/
        ├── login/
        └── ...
```

## Setup and Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Configure Supabase

1.  **Create a Supabase Project**: Go to [supabase.com](https://supabase.com) and create a new project.
2.  **Get API Keys**: In your Supabase project dashboard, navigate to **Project Settings** > **API**. You will need the **Project URL** and the `anon` **public key**.
3.  **Get Service Role Key**: Under the same API settings, find the `service_role` secret key. **NEVER expose this key on the client-side.**
4.  **Database Password**: Go to **Project Settings** > **Database** and set a strong password for your database.

### 3. Configure Environment Variables

1.  **For the Mobile App**:
    -   In the `ff-tournament-app/` directory, create a file named `.env` by copying the `.env.example` file.
    -   Populate it with your Supabase URL and anon key.

    ```sh
    # ff-tournament-app/.env
    EXPO_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
    EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
    EXPO_PUBLIC_RAZORPAY_KEY_ID=<your-razorpay-key-id>
    ```

2.  **For Supabase Edge Functions**:
    -   In your Supabase project dashboard, go to **Project Settings** > **Edge Functions**.
    -   Add the following secrets. These will be available as environment variables in your functions.
        -   `SUPABASE_SERVICE_ROLE_KEY`: Your `service_role` secret key.
        -   `RAZORPAY_KEY_ID`: Your Razorpay Key ID.
        -   `RAZORPAY_KEY_SECRET`: Your Razorpay Key Secret.
        -   `RAZORPAY_WEBHOOK_SECRET`: The secret you define when creating the Razorpay webhook.

### 4. Install Dependencies

```bash
npm install --prefix ./ff-tournament-app
```

### 5. Run the Migrations

You can apply the SQL schemas to your Supabase database using a GUI tool like the Supabase SQL Editor or a CLI tool like `psql`.

1.  Navigate to the **SQL Editor** in your Supabase dashboard.
2.  Copy and paste the contents of `V1__init_schema.sql`, `V3__auth_functions.sql`, `V4__payment_functions.sql`, and `V5__winnings_functions.sql` into the editor and run them.
3.  **Seed the Admin User**: Open `V2__seed_admin.sql`, replace `'YOUR_SECURE_PASSWORD'` with a strong password, and run the script in the SQL Editor.

### 6. Deploy Edge Functions

Deploy all server-side functions using the Supabase CLI.

```bash
# Install the Supabase CLI if you haven't already
npm install supabase --save-dev

# Link your local project to your Supabase project
npx supabase login
npx supabase link --project-ref <your-project-id>

# Deploy all functions
npx supabase functions deploy
```

## Running the App

After completing the setup, you can run the app in development mode:

```bash
# Run on Android
npm run --prefix ./ff-tournament-app android

# Run on iOS (requires macOS)
npm run --prefix ./ff-tournament-app ios
```

## Building the Android APK

To build a production-ready APK:

1.  **Configure `eas.json`**: Make sure the `eas.json` file in `ff-tournament-app/` is configured for your project.
2.  **Run the Build**: Use the Expo Application Services (EAS) CLI to build the APK.

    ```bash
    # Install EAS CLI globally
    npm install -g eas-cli

    # Login to your Expo account
    eas login

    # Configure the project
    eas build:configure --platform android

    # Run the build
    eas build --platform android --profile preview --non-interactive
    ```
3.  Once the build is complete, EAS will provide a link to download the signed APK.

## Security Checklist

-   [ ] **Rotate Keys**: Regularly rotate your `service_role` key, database password, and Razorpay secrets.
-   [ ] **Never Expose Secrets**: Ensure that no secret keys (`service_role`, `RAZORPAY_KEY_SECRET`, etc.) are ever committed to the Git repository or exposed in the client-side application code.
-   [ ] **Enable RLS**: The provided SQL schema includes Row-Level Security (RLS) policy templates. You **must** enable and configure these policies for all tables containing sensitive data to enforce data access rules.
-   [ ] **Secure Webhooks**: The Razorpay webhook uses a secret to verify incoming requests. Ensure this secret is strong and kept confidential.
-   [ ] **Input Validation**: All Edge Functions should validate and sanitize input from the client to prevent injection attacks.

## Test Accounts

-   **Admin**:
    -   **Mobile**: `9142218328`
    -   **Password**: The one you set in `V2__seed_admin.sql`.
-   **Player (Seed Example)**:
    -   Create a test player through the registration screen. Use an `ff_uid` like `test_player_001`.