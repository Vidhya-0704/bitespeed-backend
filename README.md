# Bitespeed Backend Task – Identity Reconciliation

## 🌍 Live API Endpoint

POST  
http://43.204.96.204:3000/identify

---

## 📌 Overview

This project implements the Identity Reconciliation service as described in the Bitespeed Backend Task.

The service consolidates customer identities across multiple purchases where users may use different email addresses and phone numbers.

The solution ensures:

- A single primary contact per identity
- Multiple linked secondary contacts
- The oldest contact always remains primary
- Automatic merging of two primary contacts when connected
- Deduplication of emails and phone numbers
- Correct response format as specified in the task

---

## 🏗 Architecture & Design

- Node.js + Express for API layer
- TypeScript for type safety
- PostgreSQL as relational database
- Prisma ORM for database interaction
- AWS EC2 for deployment
- PM2 for production process management

The reconciliation logic:

1. Searches for existing contacts by email OR phone number.
2. Determines the oldest contact as primary.
3. Converts conflicting primaries into secondaries when required.
4. Links all related contacts.
5. Returns a consolidated identity response.

---

## 📬 API Endpoint

### POST `/identify`

### Request Body (JSON)

{
  "email": "string (optional)",
  "phoneNumber": "string (optional)"
}

At least one of `email` or `phoneNumber` must be provided.

---

### Response Format

{
  "contact": {
    "primaryContactId": number,
    "emails": string[],
    "phoneNumbers": string[],
    "secondaryContactIds": number[]
  }
}

---

## 🔁 Logic Implemented

- If no matching contact exists → create a new primary contact.
- If email OR phone matches existing contacts → link appropriately.
- If two primary contacts become connected → the oldest remains primary.
- All related contacts are consolidated.
- Duplicate emails and phone numbers are removed in the response.
- Multi-level linking scenarios are handled correctly.

---

## 🧪 Test Scenarios Covered

- New primary contact creation
- Secondary contact creation
- Merging two primary contacts
- Multi-level linking
- Deduplication handling

All scenarios were tested using real HTTP requests.

---

## 🚀 Running Locally

1. Clone the repository.

2. Install dependencies:

   npm install

3. Configure PostgreSQL and update `.env`:

   DATABASE_URL="your_postgres_connection_string"

4. Run database migration:

   npx prisma migrate dev

5. Start the server:

   npm run dev

---

## 🌐 Production Deployment

- Hosted on AWS EC2
- Managed using PM2
- Publicly accessible endpoint
- Fully tested with real HTTP requests

---

## 📂 GitHub Repository

https://github.com/Vidhya-0704/bitespeed-backend
