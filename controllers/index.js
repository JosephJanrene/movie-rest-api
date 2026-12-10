const db = require("../configuration/firebaseConfig");
const createCrudController = require("./crudController");

// Checks that a document with this id exists in a collection
const exists = async (collection, id) => {
  const doc = await db.collection(collection).doc(String(id)).get();
  return doc.exists;
};

const genres = createCrudController({
  collection: "genres",
  idField: "genreId",
  required: ["genreName"],
  optional: ["description"],
});

const directors = createCrudController({
  collection: "directors",
  idField: "directorId",
  required: ["firstName", "lastName", "nationality"],
  optional: ["birthyear"],
  numeric: ["birthyear"],
});

const actors = createCrudController({
  collection: "actors",
  idField: "actorId",
  required: ["firstName", "lastName"],
  optional: ["nationality", "birthyear"],
  numeric: ["birthyear"],
});

const movies = createCrudController({
  collection: "movies",
  idField: "movieId",
  required: ["title", "releaseYear", "genreId", "directorId"],
  optional: ["description", "duration", "rating", "receivedOscar", "posterURL"],
  numeric: ["releaseYear", "genreId", "directorId", "duration", "rating"],
  boolean: ["receivedOscar"],
  defaults: { receivedOscar: () => false },
  validate: async (data) => {
    if (data.genreId !== undefined && !(await exists("genres", data.genreId))) {
      return "genreId does not exist in genres";
    }
    if (data.directorId !== undefined && !(await exists("directors", data.directorId))) {
      return "directorId does not exist in directors";
    }
    return null;
  },
});

const movieActors = createCrudController({
  collection: "movieActors",
  idField: "movieActorId",
  required: ["movieId", "actorId"],
  optional: ["characterName"],
  numeric: ["movieId", "actorId"],
  validate: async (data) => {
    if (data.movieId !== undefined && !(await exists("movies", data.movieId))) {
      return "movieId does not exist in movies";
    }
    if (data.actorId !== undefined && !(await exists("actors", data.actorId))) {
      return "actorId does not exist in actors";
    }
    return null;
  },
});

const reviews = createCrudController({
  collection: "reviews",
  idField: "reviewId",
  required: ["movieId", "reviewerName", "rating"],
  optional: ["comment", "reviewDate"],
  numeric: ["movieId", "rating"],
  defaults: { reviewDate: () => new Date().toISOString().split("T")[0] },
  validate: async (data) => {
    if (data.movieId !== undefined && !(await exists("movies", data.movieId))) {
      return "movieId does not exist in movies";
    }
    return null;
  },
});

module.exports = { movies, genres, directors, actors, movieActors, reviews };