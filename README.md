# Movie REST API

A REST API for a Movie Management System, built with Node.js, Express and Cloud Firestore (Firebase Admin SDK). It was made for IM101 (Advanced Database Systems) and SIA101 (System Integration and Architecture) and is tested with Postman.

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

## Endpoints

Base address: `http://localhost:3000`

Every resource has the same five endpoints:

| Method | Endpoint | Action |
|---|---|---|
| GET | `/api/{resource}` | Get all records |
| GET | `/api/{resource}/:id` | Get one record |
| POST | `/api/{resource}` | Create a record (do not send an ID) |
| PUT | `/api/{resource}/:id` | Update the fields that are sent |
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

Response codes: 200 success, 201 created, 400 missing or invalid data (including a reference that does not exist), 404 not found, 500 server error.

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

3. Check the connection to Firestore:

   ```
   node testFirestore.js
   ```

   It should print `Successfully connected to Firestore!`.

4. Start the server and keep the terminal open:

   ```
   node server.js
   ```

   It should print `Server running on http://localhost:3000`.

## Testing with Postman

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

## Project structure

```
configuration/   Firebase setup and the numeric ID counter
controllers/     A reusable CRUD controller and the six collection controllers
routes/          Builds the five routes for each controller
server.js        Starts Express and mounts the routes under /api
testFirestore.js Checks the connection to Firestore
```

## Security

- `credentials/` and `serviceAccountKey.json` are listed in `.gitignore`. Never commit the key.
- If the key is ever exposed, revoke it in the Firebase Console (Project settings, then Service accounts) and generate a new one.
