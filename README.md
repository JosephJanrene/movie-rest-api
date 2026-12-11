# Movie REST API

A REST API for a Movie Management System, built with Node.js, Express and Cloud Firestore (Firebase Admin SDK). It was made for IM101 (Advanced Database Systems) and SIA101 (System Integration and Architecture) and is tested with Postman.

## Technologies

- Node.js and Express (REST API)
- Cloud Firestore with the Firebase Admin SDK (database)
- Firebase Authentication (users and Bearer tokens)
- Postman (testing)
- dotenv (reads the .env file)

## Dependencies

| Package | Use |
|---|---|
| express | Web server and routes |
| firebase-admin | Connects the server to Firestore and checks login tokens |
| dotenv | Loads FIREBASE_API_KEY from the .env file |

They are installed with `npm install`.

## Collections

| Collection | Fields |
|---|---|
| movies | movieId, title, description, releaseYear, genreId, directorId, duration, rating, receivedOscar, posterURL |
| genres | genreId, genreName, description |
| directors | directorId, firstName, lastName, nationality, birthyear |
| actors | actorId, firstName, lastName, nationality, birthyear |
| movieActors | movieActorId, movieId, actorId, characterName |
| reviews | reviewId, movieId, reviewerName, rating, comment, reviewDate |

IDs are numbers (1, 2, 3...) created by the API. Firestore does not enforce foreign keys, so the API checks references before saving: a movie needs an existing genreId and directorId, a movieActors record needs an existing movieId and actorId, and a review needs an existing movieId.

## Authentication (Bearer token)

Every request to `/api/movies`, `/api/genres`, `/api/directors`, `/api/actors`, `/api/movie-actors` and `/api/reviews` needs a token. A user gets a token by logging in.

| Method | Endpoint | Action |
|---|---|---|
| POST | `/api/auth/register` | Create a user (email and password, at least 6 characters) |
| POST | `/api/auth/login` | Log in and receive an `accessToken` |
| GET | `/api/auth/me` | Show the logged-in user (needs a token) |

1. `POST /api/auth/register` with `{ "email": "user@example.com", "password": "secret123" }`
2. `POST /api/auth/login` with the same body. Copy the `accessToken` from the response.
3. In Postman open the Authorization tab, choose **Bearer Token** and paste the token. You can also send the header `Authorization: Bearer <accessToken>`.

Tokens expire after 1 hour, so log in again to get a new one. A request with no token, or with a wrong or expired token, gets status 401. Users are Firebase Authentication accounts, so an account created on the movie website can also log in here.

## Endpoints

Base address: `http://localhost:3000`

Every resource has the same six endpoints. All of them need a Bearer token (see Authentication):

| Method | Endpoint | Action |
|---|---|---|
| GET | `/api/{resource}` | Get all records |
| GET | `/api/{resource}/:id` | Get one record |
| POST | `/api/{resource}` | Create a record (do not send an ID) |
| PUT | `/api/{resource}/:id` | Replace the whole record. All required fields must be sent |
| PATCH | `/api/{resource}/:id` | Change only the fields that are sent |
| DELETE | `/api/{resource}/:id` | Delete a record |

Resources: `movies`, `genres`, `directors`, `actors`, `movie-actors`, `reviews`.

| Resource | Required fields | Optional fields |
|---|---|---|
| movies | title, releaseYear, genreId, directorId | description, duration, rating, receivedOscar, posterURL |
| genres | genreName | description |
| directors | firstName, lastName, nationality | birthyear |
| actors | firstName, lastName | nationality, birthyear |
| movie-actors | movieId, actorId | characterName |
| reviews | movieId, reviewerName, rating | comment, reviewDate |

Response codes: 200 success, 201 created, 400 missing or invalid data (including a reference that does not exist), 401 missing or invalid token, 404 not found, 409 email already registered, 500 server error.

## Setup

1. Clone the repository and install the packages:

   ```
   git clone https://github.com/JosephJanrene/movie-rest-api.git
   cd movie-rest-api
   npm install
   ```

2. Add the Firebase credentials. The service account key is **not** in this repository, because anyone who has it can access the Firebase project. Ask the owner for the file, then save it as:

   ```
   credentials/serviceAccountKey.json
   ```

3. Create a file named `.env` in the project folder with the Firebase Web API key (the `apiKey` value of the Firebase web app, used for logging in users). A template is in `.env.example`.

   ```
   FIREBASE_API_KEY=your_firebase_web_api_key
   ```

4. Check the connection to Firestore:

   ```
   node testFirestore.js
   ```

   It should print `Successfully connected to Firestore!`.

5. Start the server and keep the terminal open:

   ```
   node server.js
   ```

   It should print `Server running on http://localhost:3000`.

## Testing with Postman

- Log in first (see Authentication) and use the Bearer token on every request to the data endpoints.
- Put only the address in the URL box (for example `http://localhost:3000/api/genres`) and choose the method in the dropdown.
- For POST and PUT, open Body, choose raw and JSON.
- Create records in this order, because later ones link to earlier ones: genres, directors, actors, movies, movie-actors, reviews.

Example: create a genre with `POST /api/genres`

```json
{ "genreName": "Sci-Fi", "description": "Science fiction movies" }
```

Example: create a movie with `POST /api/movies` (genreId 1 and directorId 1 must exist)

```json
{
  "title": "Inception",
  "description": "A thief enters people's dreams.",
  "releaseYear": 2010,
  "genreId": 1,
  "directorId": 1,
  "duration": 148,
  "rating": 8.8,
  "receivedOscar": true,
  "posterURL": ""
}
```

Example of a validation error (status 400):

```json
{ "message": "genreId does not exist in genres" }
```

## Sample responses

`GET /api/movies/1` (200)

```json
{ "movieId": 1, "title": "Inception", "releaseYear": 2010, "genreId": 1, "directorId": 1, "duration": 148, "rating": 8.8, "receivedOscar": true, "posterURL": "", "description": "A thief enters people's dreams." }
```

`POST /api/movies` (201) returns the new record with its numeric ID.

`PUT /api/movies/1` (200) with every required field

```json
{ "message": "Replaced", "data": { "movieId": 1, "title": "Inception", "releaseYear": 2010, "genreId": 1, "directorId": 1, "receivedOscar": true } }
```

`PUT /api/movies/1` (400) when a required field is missing

```json
{ "message": "PUT needs all required fields. Missing: title, releaseYear, genreId, directorId" }
```

`PATCH /api/movies/1` (200) with `{ "rating": 9.5 }`

```json
{ "message": "Updated", "data": { "movieId": 1, "title": "Inception", "rating": 9.5 } }
```

`DELETE /api/movies/1` (200)

```json
{ "message": "Deleted" }
```

Token errors (401)

```json
{ "message": "Missing token. Send the header Authorization: Bearer <token>" }
{ "message": "Invalid or expired token" }
```

## Project structure

```
configuration/   Firebase setup and the numeric ID counter
controllers/     A reusable CRUD controller, the six collection controllers and the login controller
middleware/      Checks the Bearer token on every protected request
routes/          Builds the six routes (GET, GET by id, POST, PUT, PATCH, DELETE) for each controller
server.js        Starts Express and mounts the routes under /api
testFirestore.js Checks the connection to Firestore
```

## Security

- `credentials/` and `serviceAccountKey.json` are listed in `.gitignore`. Never commit the key.
- `.env` is also ignored by Git. Never commit it.
- If the key is ever exposed, revoke it in the Firebase Console (Project settings, then Service accounts) and generate a new one.
