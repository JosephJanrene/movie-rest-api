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

### GET endpoint examples for every resource

The following examples use the local base address `http://localhost:3000`. Replace `:id` with the numeric ID of the record you want to retrieve. Every request requires a valid Bearer token.

| Resource | GET all records | GET one record |
|---|---|---|
| Movies | `GET /api/movies` | `GET /api/movies/1` |
| Genres | `GET /api/genres` | `GET /api/genres/1` |
| Directors | `GET /api/directors` | `GET /api/directors/1` |
| Actors | `GET /api/actors` | `GET /api/actors/1` |
| Movie actors | `GET /api/movie-actors` | `GET /api/movie-actors/1` |
| Reviews | `GET /api/reviews` | `GET /api/reviews/1` |

For example, to retrieve all genres, send `GET http://localhost:3000/api/genres` in Postman. To retrieve the genre with ID `1`, send `GET http://localhost:3000/api/genres/1`. The same URL pattern applies to each resource in the table.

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


## Movie_REST_API Postman Collection

The project includes a Postman collection named **Movie_REST_API** for testing the Movie REST API. It covers authentication, movie retrieval, and movie CRUD operations. The collection uses `http://localhost:3000` as its default base URL.

### Importing and preparing the collection

1. Open Postman and select **Import**.
2. Import `Movie_REST_API.postman_collection.json`.
3. Start the API server with `node server.js`.
4. Open **1. Authentication (valid, invalid and missing token)**.
5. If you do not already have an account, optionally run **Register a user (optional)** after editing the sample email and password.
6. Open **Login (valid) - saves the token**, enter your registered email and password, and send the request.
7. After a successful login, the test script automatically saves the returned `accessToken` in the collection variable. Protected requests use this variable as their Bearer token.

### Collection variables

| Variable | Default value / purpose |
|---|---|
| `baseUrl` | `http://localhost:3000` — API server address |
| `accessToken` | Blank initially; populated automatically after a successful login |
| `movieId` | Blank initially; populated automatically after creating a movie |
| `genreId` | `1` — must refer to an existing genre |
| `directorId` | `1` — must refer to an existing director |

Update `baseUrl` if the API runs at a different address or port. Before creating a movie, make sure `genreId` and `directorId` refer to records that already exist in Firestore.

### Requests included in the collection

| Collection folder | Request | Expected result |
|---|---|---|
| **1. Authentication (valid, invalid and missing token)** | Register a user (optional) | `201 Created`; `409 Conflict` if the email is already registered |
| | Login with a wrong password | `401 Unauthorized` |
| | Login (valid) - saves the token | `200 OK`; saves `accessToken` |
| | GET movies - MISSING token | `401 Unauthorized` |
| | GET movies - INVALID token | `401 Unauthorized` |
| | GET movies - VALID token | `200 OK` |
| | GET auth/me - who am I | `200 OK` |
| **2. GET** | GET all movies | `200 OK` |
| | GET all genres | `200 OK` |
| | GET one movie | `200 OK` |
| | GET a movie that does not exist | `404 Not Found` |
| **3. POST** | POST - Create a movie | `201 Created`; saves the returned `movieId` |
| | POST - Genre that does not exist | `400 Bad Request` |
| | POST - Missing title | `400 Bad Request` |
| **4. PUT (replaces the whole record)** | PUT - Replace the movie | `200 OK` |
| | PUT - Missing required fields | `400 Bad Request` |
| | GET - Verify the PUT change | `200 OK` |
| **5. PATCH (changes only the fields sent)** | PATCH - Change only the rating | `200 OK` |
| | GET - Verify the PATCH change | `200 OK` |
| **6. DELETE** | DELETE - Delete the movie | `200 OK` |
| | GET - Verify the movie is gone | `404 Not Found` |

### Recommended testing order

1. Register a user if needed.
2. Run **Login (valid) - saves the token**.
3. Run the missing-token and invalid-token checks, followed by the valid-token checks.
4. Run the GET requests. For **GET one movie**, first create a movie or manually set `movieId` to an existing movie ID.
5. Run **POST - Create a movie**. Confirm that the selected `genreId` and `directorId` exist. The test script stores the returned `movieId`.
6. Run the PUT requests, then the GET verification request.
7. Run the PATCH request, then its GET verification request.
8. Run DELETE last, followed by the GET verification request that expects `404`.

The collection's tests check the expected HTTP status codes. The successful-login request saves `accessToken`, and the create-movie request saves `movieId`, allowing later requests to reuse those values automatically.

> **Important:** PUT replaces the movie record, PATCH updates only the fields sent, and DELETE removes the movie identified by `{{movieId}}`. Use a demonstration record when testing and run DELETE only after completing the other tests. This collection focuses on authentication and the movie endpoints; the README's other resource endpoints remain documented in the Endpoints section above.

## Path Parameters and Query Parameters

### Path Parameter

A path parameter is included directly in the URL to identify a specific resource. In this API, the movie ID is used as a path parameter when retrieving, updating, or deleting one movie.

**Example: Get a movie by ID**

```http
GET http://localhost:3000/api/movies/1
```

- `1` is the movie ID supplied in the URL.
- The endpoint retrieves the movie whose ID is `1`.
- In the Postman collection, the same endpoint uses the `{{movieId}}` variable:

```http
GET http://localhost:3000/api/movies/{{movieId}}
```

The collection also uses this path parameter for the PUT, PATCH, and DELETE requests.

### Query Parameter

A query parameter is added after a `?` in the URL as a key-value pair. It is commonly used to filter, search, or sort results.

**Illustrative example (not currently implemented in this API):**

```http
GET http://localhost:3000/api/movies?title=Inception
```

- `title` is the query parameter name.
- `Inception` is the query parameter value.
- This example would request movies filtered by title, but the current API and supplied Postman collection do not implement this query filter. It is shown only to demonstrate query parameter URL syntax.

