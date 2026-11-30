# WATCHMAN

### Your credentials. Under watch.

A professional MERN-stack password manager built as an academic project.

## Stack

- MongoDB
- Express.js
- React + Vite
- Node.js
- bcryptjs for master-password hashing
- AES-256-GCM for stored credential encryption
- React Router
- Docker Compose for MongoDB

## Features

- First-time master password setup
- Master password confirmation
- Minimum 8-character validation
- bcrypt password hashing
- Vault unlock with bcrypt verification
- Protected React route
- Add, update and delete credentials
- Duplicate source prevention through unique database index
- Search/filter credentials
- Show/hide password
- Copy password to clipboard
- AES-256-GCM encryption for stored passwords
- Encryption key loaded from `.env`
- MongoDB in Docker
- Five demo credentials for presentation/testing

## Requirements

- Node.js 18+
- npm
- Docker Desktop

## 1. Start MongoDB

From the project root:

```bash
docker compose up -d
```

Check:

```bash
docker ps
```

MongoDB is exposed on port `27017`.

## 2. Configure server

```bash
cd server
copy .env.example .env
npm install
```

Open `.env` and replace the example `ENCRYPTION_KEY` with a 32-byte key.

You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The resulting 64-character hex string goes into:

```env
ENCRYPTION_KEY=YOUR_64_CHARACTER_HEX_KEY
```

Then start the API:

```bash
npm run dev
```

The server runs at `http://localhost:5000`.

## 3. Start React

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the URL shown by Vite, normally:

`http://localhost:5173`

## 4. First run

1. Create a master password with at least 8 characters.
2. Confirm it.
3. Unlock the vault.
4. Add credentials.
5. Search, reveal, copy, edit and delete them.

## Demo data

The dashboard includes a button to seed five safe demo credentials. Demo passwords are encrypted before being stored.

## API

### Authentication

- `POST /api/auth/setup`
- `POST /api/auth/unlock`

### Credentials

Protected with the vault token:

- `GET /api/passwords`
- `POST /api/passwords`
- `PUT /api/passwords/:id`
- `DELETE /api/passwords/:id`
- `GET /api/passwords/:id/reveal`
- `POST /api/passwords/seed`

## Security notes

The master password is never stored. It is hashed with bcrypt.

Saved website passwords must be recoverable when the user chooses **Show**, so they are encrypted using AES-256-GCM. The encryption key is supplied through the server `.env` file and is never stored in MongoDB.

This is an academic project and should not be used as a production password manager without a professional security review.
