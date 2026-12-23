# StudyNook

[Live site](https://studynook-hazel.vercel.app/) · [Booking API repository](https://github.com/kawser0x/studynook-server) · [Case study](https://portfolio-k-five.vercel.app/projects/studynook)

Students filter rooms by amenities, choose a date and compare hourly costs. Room owners manage their own listings, and students can review or cancel reservations from their dashboard.

[![Checks](https://github.com/kawser0x/studynook/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/kawser0x/studynook/actions/workflows/checks.yml)

![StudyNook search page for reserving a study room](docs/preview.png)

## When do reservations overlap?

I split the booking flow between the [room modal](src/components/BookRoomModal.jsx), which calculates a quote, and the Express API, which checks existing bookings for the selected room and date. With an existing booking from 10:00 to 12:00, these boundaries matter.

| Requested slot | Expected result | Reason |
| --- | --- | --- |
| 09:00–10:00 | Available | Ends when the existing booking begins |
| 09:00–11:00 | Conflict | Shares the 10:00–11:00 hour |
| 12:00–13:00 | Available | Starts when the existing booking ends |

The end time is exclusive. The overlap rule is `requestedStart < existingEnd && requestedEnd > existingStart`. A client can show valid hours, but only the API can check competing reservations. A separate read and write can still race when two people book at once.

```mermaid
flowchart TD
  UI[Next.js room search] --> Form[Select date and hours]
  Form -->|POST /bookings| API[Express API]
  API --> DB[(MongoDB)]
  API -->|Accepted| List[My bookings]
  API -->|Conflict| Form
  UI --> Auth[Better Auth]
```

## Run locally

Use Node.js 24, npm and MongoDB. Start the [companion server](https://github.com/kawser0x/studynook-server) using its setup instructions. The client and server have separate environments.

1. Run `npm install` from this repository's root.
2. Create an untracked `.env.local` using the values below. Match the backend URL to the port used by the API. Replace the secret and supply Google credentials for Google sign-in.
3. Run `npm run dev`. Open [Rooms](http://localhost:3000/rooms), select a room and change the end time to see the quote update.

```dotenv
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-a-random-secret
MONGODB_URI=mongodb://127.0.0.1:27017/studynook
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

The [auth adapter](src/lib/auth.js) uses the `studynook` database. After signing in, visit `/my-bookings` to manage reservations or `/my-listings` to manage rooms.

## Run the checks

The [time calculations](src/lib/room-time.mjs) offer whole-hour slots from 08:00 to 20:00. The [tests](tests/room-time.test.mjs) check closing time, later end times and price calculations. To check conflicts end to end, repeat the table above against a local API with a test room. Run from the repository root with Node.js 24.

```sh
node --test tests/room-time.test.mjs
```

## License

MIT License.
