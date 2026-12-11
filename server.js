require("dotenv").config({ quiet: true });

const express = require("express");
const controllers = require("./controllers");
const createCrudRouter = require("./routes/crudRouter");
const authRoutes = require("./routes/authRoutes");
const requireAuth = require("./middleware/authMiddleware");

const app = express();
app.use(express.json());

// public: register and log in
app.use("/api/auth", authRoutes);

// protected: every request needs a Bearer token
app.use("/api/movies", requireAuth, createCrudRouter(controllers.movies));
app.use("/api/genres", requireAuth, createCrudRouter(controllers.genres));
app.use("/api/directors", requireAuth, createCrudRouter(controllers.directors));
app.use("/api/actors", requireAuth, createCrudRouter(controllers.actors));
app.use("/api/movie-actors", requireAuth, createCrudRouter(controllers.movieActors));
app.use("/api/reviews", requireAuth, createCrudRouter(controllers.reviews));

app.listen(3000, () => console.log("Server running on http://localhost:3000"));