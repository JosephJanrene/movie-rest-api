const express = require("express");
const controllers = require("./controllers");
const createCrudRouter = require("./routes/crudRouter");

const app = express();
app.use(express.json());

app.use("/api/movies", createCrudRouter(controllers.movies));
app.use("/api/genres", createCrudRouter(controllers.genres));
app.use("/api/directors", createCrudRouter(controllers.directors));
app.use("/api/actors", createCrudRouter(controllers.actors));
app.use("/api/movie-actors", createCrudRouter(controllers.movieActors));
app.use("/api/reviews", createCrudRouter(controllers.reviews));

app.listen(3000, () => console.log("Server running on http://localhost:3000"));