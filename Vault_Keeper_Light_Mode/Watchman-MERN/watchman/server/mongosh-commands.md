# Watchman — mongosh demonstration

Open the Mongo shell against the Docker MongoDB:

```bash
mongosh "mongodb://127.0.0.1:27017/watchman"
```

## Show databases

```javascript
show dbs
```

## Select Watchman

```javascript
use watchman
```

## Create / insert an auth document

Normally the application creates this document. For demonstration:

```javascript
db.auth.insertOne({
  passwordHash: "$2a$12$exampleOnlyNotARealHash",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## Create a password document

The application should normally create encrypted records:

```javascript
db.passwords.insertOne({
  source: "Example",
  username: "demo@example.com",
  encryptedPassword: "encrypted-value",
  iv: "initialization-vector",
  authTag: "authentication-tag",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## Read

```javascript
db.auth.find()
db.passwords.find()
```

## Update

```javascript
db.passwords.updateOne(
  { source: "Example" },
  { $set: { username: "updated@example.com", updatedAt: new Date() } }
)
```

## Delete

```javascript
db.passwords.deleteOne({ source: "Example" })
```

Do not manually store a real plaintext password in MongoDB. Watchman's application encrypts saved passwords before storage.
