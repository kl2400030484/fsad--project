# EaseHire Frontend (React, JavaScript)

Frontend-only production-style MVP for an Unstop-like hiring platform with role-based dashboards and mock API workflows.

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Mock Login Credentials

Use password: `password123`

- `admin@easehire.com` (ADMIN)
- `user@easehire.com` (USER)
- `professional@easehire.com` (PROFESSIONAL)
- `support@easehire.com` (SUPPORT)

You can also create USER/PROFESSIONAL accounts from signup.

## Tech

- React (JavaScript only)
- React Router
- Axios-ready HTTP client (`src/api/httpClient.js`)
- Context API for auth + toast state
- Promise-based mock service layer with simulated delays

## Structure

```text
src/
  api/
  components/
  pages/
  layouts/
  routes/
  context/
  utils/
  App.js
  index.js
```

## Notes

- Authentication is mocked via fake JWT + role persisted in `localStorage`.
- Mock database is persisted in `localStorage` (`easehire_mock_db_v1`).
- Services in `src/api/` are structured to be replaceable with real Spring Boot APIs later.
