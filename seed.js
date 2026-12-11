// seed.js
// Adds 31 movies with their genres, directors, actors, cast links (movieActors)
// and one review each. Safe to run again: movies that already exist are skipped,
// and existing genres, directors and actors are reused (never duplicated).
//
// Run it from the MOVIE_REST_API folder:   node seed.js

const db = require("./configuration/firebaseConfig");
const getNextId = require("./configuration/getNextId");

// ---------- helpers ----------
const normalize = (text) => text.trim().replace(/\s+/g, " ").toLowerCase();

// "Christopher Nolan" -> first: Christopher, last: Nolan (last word = last name)
const splitName = (fullName) => {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
};

// saves a document with a numeric id, using the same counters as the API
const add = async (collection, idField, data) => {
  const id = await getNextId(collection);
  await db
    .collection(collection)
    .doc(String(id))
    .set({ [idField]: id, ...data });
  return id;
};

// name -> id, filled from Firestore first so nothing gets duplicated
const genreIds = new Map();
const directorIds = new Map();
const actorIds = new Map();
const movieTitles = new Set();

const preload = async () => {
  (await db.collection("genres").get()).forEach((d) => {
    const g = d.data();
    if (g.genreName) genreIds.set(normalize(g.genreName), g.genreId);
  });
  (await db.collection("directors").get()).forEach((d) => {
    const x = d.data();
    if (x.firstName && x.lastName) {
      directorIds.set(normalize(x.firstName + " " + x.lastName), x.directorId);
    }
  });
  (await db.collection("actors").get()).forEach((d) => {
    const x = d.data();
    if (x.firstName && x.lastName) {
      actorIds.set(normalize(x.firstName + " " + x.lastName), x.actorId);
    }
  });
  (await db.collection("movies").get()).forEach((d) => {
    const m = d.data();
    if (m.title) movieTitles.add(normalize(m.title));
  });
};

const getGenreId = async (name) => {
  const key = normalize(name);
  if (!genreIds.has(key)) {
    const id = await add("genres", "genreId", {
      genreName: name,
      description: genreInfo[name] || "",
    });
    genreIds.set(key, id);
  }
  return genreIds.get(key);
};

const getDirectorId = async (name, nationality, birthyear) => {
  const key = normalize(name);
  if (!directorIds.has(key)) {
    const { firstName, lastName } = splitName(name);
    const id = await add("directors", "directorId", {
      firstName,
      lastName,
      nationality,
      birthyear,
    });
    directorIds.set(key, id);
  }
  return directorIds.get(key);
};

const getActorId = async (name) => {
  const key = normalize(name);
  if (!actorIds.has(key)) {
    const { firstName, lastName } = splitName(name);
    const id = await add("actors", "actorId", { firstName, lastName });
    actorIds.set(key, id);
  }
  return actorIds.get(key);
};

// ---------- data ----------
const genreInfo = {
  Drama: "Serious, character-driven stories",
  Crime: "Stories about criminals and the underworld",
  Action: "Fast-paced stories full of fights and chases",
  Romance: "Stories centered on love and relationships",
  "Sci-Fi": "Science fiction movies",
  Adventure: "Journeys and daring quests",
  Thriller: "Suspenseful stories that keep you on edge",
  Animation: "Animated feature films",
  War: "Stories set during wartime",
  Mystery: "Stories built around secrets and puzzles",
  Musical: "Stories told through music and song",
  Horror: "Stories meant to frighten and unsettle",
};

// director: [full name, nationality, birth year]
// cast: [actor full name, character name]
// review: [reviewer name, rating 1 to 5, comment]
const movies = [
  {
    title: "The Shawshank Redemption",
    description:
      "A banker wrongly convicted of murder befriends a fellow inmate and slowly builds hope inside Shawshank State Penitentiary.",
    releaseYear: 1994,
    duration: 142,
    rating: 9.3,
    receivedOscar: false,
    genre: "Drama",
    director: ["Frank Darabont", "American", 1959],
    cast: [
      ["Tim Robbins", "Andy Dufresne"],
      ["Morgan Freeman", "Ellis Boyd Redding"],
      ["Bob Gunton", "Warden Norton"],
    ],
    review: ["Juan Dela Cruz", 5, "A story about hope that stays with you."],
  },
  {
    title: "The Godfather",
    description:
      "The aging patriarch of a New York crime family passes control to his reluctant youngest son.",
    releaseYear: 1972,
    duration: 175,
    rating: 9.2,
    receivedOscar: true,
    genre: "Crime",
    director: ["Francis Ford Coppola", "American", 1939],
    cast: [
      ["Marlon Brando", "Vito Corleone"],
      ["Al Pacino", "Michael Corleone"],
      ["James Caan", "Sonny Corleone"],
    ],
    review: ["Maria Santos", 5, "A masterpiece from start to finish."],
  },
  {
    title: "The Dark Knight",
    description:
      "Batman faces the Joker, a chaotic criminal who pushes Gotham City to its breaking point.",
    releaseYear: 2008,
    duration: 152,
    rating: 9.0,
    receivedOscar: true,
    genre: "Action",
    director: ["Christopher Nolan", "British", 1970],
    cast: [
      ["Christian Bale", "Bruce Wayne"],
      ["Heath Ledger", "Joker"],
      ["Aaron Eckhart", "Harvey Dent"],
    ],
    review: ["Jose Reyes", 5, "Heath Ledger steals every scene."],
  },
  {
    title: "Forrest Gump",
    description:
      "A kind-hearted man from Alabama unknowingly takes part in some of the biggest moments of American history.",
    releaseYear: 1994,
    duration: 142,
    rating: 8.8,
    receivedOscar: true,
    genre: "Drama",
    director: ["Robert Zemeckis", "American", 1952],
    cast: [
      ["Tom Hanks", "Forrest Gump"],
      ["Robin Wright", "Jenny Curran"],
      ["Gary Sinise", "Lieutenant Dan Taylor"],
    ],
    review: ["Ana Garcia", 5, "Funny, sad and heartwarming."],
  },
  {
    title: "Titanic",
    description:
      "A young artist and a wealthy passenger fall in love aboard the doomed ocean liner.",
    releaseYear: 1997,
    duration: 194,
    rating: 7.9,
    receivedOscar: true,
    genre: "Romance",
    director: ["James Cameron", "Canadian", 1954],
    cast: [
      ["Leonardo DiCaprio", "Jack Dawson"],
      ["Kate Winslet", "Rose DeWitt Bukater"],
      ["Billy Zane", "Cal Hockley"],
    ],
    review: ["Liza Mendoza", 4, "Long, but the ending is unforgettable."],
  },
  {
    title: "Gladiator",
    description:
      "A betrayed Roman general becomes a gladiator and seeks revenge on the corrupt emperor.",
    releaseYear: 2000,
    duration: 155,
    rating: 8.5,
    receivedOscar: true,
    genre: "Action",
    director: ["Ridley Scott", "British", 1937],
    cast: [
      ["Russell Crowe", "Maximus"],
      ["Joaquin Phoenix", "Commodus"],
      ["Connie Nielsen", "Lucilla"],
    ],
    review: ["Pedro Cruz", 5, "Epic fights and a great score."],
  },
  {
    title: "The Matrix",
    description:
      "A hacker discovers that reality is a simulation and joins a rebellion against its machine rulers.",
    releaseYear: 1999,
    duration: 136,
    rating: 8.7,
    receivedOscar: true,
    genre: "Sci-Fi",
    director: ["Lana Wachowski", "American", 1965],
    cast: [
      ["Keanu Reeves", "Neo"],
      ["Laurence Fishburne", "Morpheus"],
      ["Carrie-Anne Moss", "Trinity"],
    ],
    review: ["Mark Villanueva", 5, "It changed how action movies look."],
  },
  {
    title: "Jurassic Park",
    description:
      "A theme park of cloned dinosaurs turns deadly when its security systems fail.",
    releaseYear: 1993,
    duration: 127,
    rating: 8.2,
    receivedOscar: true,
    genre: "Adventure",
    director: ["Steven Spielberg", "American", 1946],
    cast: [
      ["Sam Neill", "Dr. Alan Grant"],
      ["Laura Dern", "Dr. Ellie Sattler"],
      ["Jeff Goldblum", "Dr. Ian Malcolm"],
    ],
    review: ["Grace Bautista", 5, "Still thrilling after all these years."],
  },
  {
    title: "Schindler's List",
    description:
      "A businessman saves more than a thousand Jewish workers from the Holocaust by employing them in his factories.",
    releaseYear: 1993,
    duration: 195,
    rating: 9.0,
    receivedOscar: true,
    genre: "Drama",
    director: ["Steven Spielberg", "American", 1946],
    cast: [
      ["Liam Neeson", "Oskar Schindler"],
      ["Ben Kingsley", "Itzhak Stern"],
      ["Ralph Fiennes", "Amon Goeth"],
    ],
    review: ["Juan Dela Cruz", 5, "Heavy, powerful and important."],
  },
  {
    title: "Parasite",
    description:
      "A poor family schemes its way into the lives of a wealthy household, with unexpected consequences.",
    releaseYear: 2019,
    duration: 132,
    rating: 8.5,
    receivedOscar: true,
    genre: "Thriller",
    director: ["Bong Joon-ho", "South Korean", 1969],
    cast: [
      ["Song Kang-ho", "Kim Ki-taek"],
      ["Lee Sun-kyun", "Park Dong-ik"],
      ["Cho Yeo-jeong", "Park Yeon-kyo"],
    ],
    review: ["Maria Santos", 5, "Smart, tense and full of surprises."],
  },
  {
    title: "Interstellar",
    description:
      "Astronauts travel through a wormhole in search of a new home for humanity.",
    releaseYear: 2014,
    duration: 169,
    rating: 8.7,
    receivedOscar: true,
    genre: "Sci-Fi",
    director: ["Christopher Nolan", "British", 1970],
    cast: [
      ["Matthew McConaughey", "Cooper"],
      ["Anne Hathaway", "Brand"],
      ["Jessica Chastain", "Murph"],
    ],
    review: ["Jose Reyes", 5, "Beautiful visuals and a big emotional punch."],
  },
  {
    title: "Inception",
    description:
      "A thief who steals secrets from dreams is offered a chance to plant an idea instead.",
    releaseYear: 2010,
    duration: 148,
    rating: 8.8,
    receivedOscar: true,
    genre: "Sci-Fi",
    director: ["Christopher Nolan", "British", 1970],
    cast: [
      ["Leonardo DiCaprio", "Cobb"],
      ["Joseph Gordon-Levitt", "Arthur"],
      ["Elliot Page", "Ariadne"],
    ],
    review: ["Ana Garcia", 5, "Mind-blowing from the first minute."],
  },
  {
    title: "Avatar",
    description:
      "A former marine joins the native people of a distant moon and must choose a side in a war.",
    releaseYear: 2009,
    duration: 162,
    rating: 7.9,
    receivedOscar: true,
    genre: "Sci-Fi",
    director: ["James Cameron", "Canadian", 1954],
    cast: [
      ["Sam Worthington", "Jake Sully"],
      ["Zoe Saldana", "Neytiri"],
      ["Sigourney Weaver", "Dr. Grace Augustine"],
    ],
    review: ["Liza Mendoza", 4, "A visual treat, best seen on a big screen."],
  },
  {
    title: "The Lion King",
    description:
      "A young lion prince flees his kingdom after his father's death and must return to claim his place.",
    releaseYear: 1994,
    duration: 88,
    rating: 8.5,
    receivedOscar: true,
    genre: "Animation",
    director: ["Roger Allers", "American", 1949],
    cast: [
      ["Matthew Broderick", "Simba"],
      ["Jeremy Irons", "Scar"],
      ["James Earl Jones", "Mufasa"],
    ],
    review: ["Pedro Cruz", 5, "The music alone makes it a classic."],
  },
  {
    title: "Finding Nemo",
    description:
      "A timid clownfish crosses the ocean to find his missing son, helped by a forgetful blue tang.",
    releaseYear: 2003,
    duration: 100,
    rating: 8.2,
    receivedOscar: true,
    genre: "Animation",
    director: ["Andrew Stanton", "American", 1965],
    cast: [
      ["Albert Brooks", "Marlin"],
      ["Ellen DeGeneres", "Dory"],
      ["Alexander Gould", "Nemo"],
    ],
    review: ["Mark Villanueva", 5, "Dory is the best part."],
  },
  {
    title: "Spirited Away",
    description:
      "A girl wanders into a world of spirits and must work in a bathhouse to free her parents.",
    releaseYear: 2001,
    duration: 125,
    rating: 8.6,
    receivedOscar: true,
    genre: "Animation",
    director: ["Hayao Miyazaki", "Japanese", 1941],
    cast: [
      ["Rumi Hiiragi", "Chihiro"],
      ["Miyu Irino", "Haku"],
      ["Mari Natsuki", "Yubaba"],
    ],
    review: ["Grace Bautista", 5, "Magical and full of imagination."],
  },
  {
    title: "The Silence of the Lambs",
    description:
      "An FBI trainee seeks the help of an imprisoned cannibal to catch another killer.",
    releaseYear: 1991,
    duration: 118,
    rating: 8.6,
    receivedOscar: true,
    genre: "Thriller",
    director: ["Jonathan Demme", "American", 1944],
    cast: [
      ["Jodie Foster", "Clarice Starling"],
      ["Anthony Hopkins", "Hannibal Lecter"],
      ["Scott Glenn", "Jack Crawford"],
    ],
    review: ["Juan Dela Cruz", 5, "Anthony Hopkins is chilling."],
  },
  {
    title: "Fight Club",
    description:
      "An unhappy office worker and a soap maker start an underground fight club that spirals out of control.",
    releaseYear: 1999,
    duration: 139,
    rating: 8.8,
    receivedOscar: false,
    genre: "Drama",
    director: ["David Fincher", "American", 1962],
    cast: [
      ["Brad Pitt", "Tyler Durden"],
      ["Edward Norton", "The Narrator"],
      ["Helena Bonham Carter", "Marla Singer"],
    ],
    review: ["Maria Santos", 4, "Dark, clever and a great twist."],
  },
  {
    title: "Se7en",
    description:
      "Two detectives hunt a killer who bases his crimes on the seven deadly sins.",
    releaseYear: 1995,
    duration: 127,
    rating: 8.6,
    receivedOscar: false,
    genre: "Thriller",
    director: ["David Fincher", "American", 1962],
    cast: [
      ["Brad Pitt", "David Mills"],
      ["Morgan Freeman", "William Somerset"],
      ["Gwyneth Paltrow", "Tracy Mills"],
    ],
    review: ["Jose Reyes", 5, "That ending is impossible to forget."],
  },
  {
    title: "Goodfellas",
    description: "The rise and fall of a young man inside the New York mafia.",
    releaseYear: 1990,
    duration: 145,
    rating: 8.7,
    receivedOscar: true,
    genre: "Crime",
    director: ["Martin Scorsese", "American", 1942],
    cast: [
      ["Ray Liotta", "Henry Hill"],
      ["Robert De Niro", "James Conway"],
      ["Joe Pesci", "Tommy DeVito"],
    ],
    review: ["Ana Garcia", 5, "Fast, funny and brutal."],
  },
  {
    title: "The Departed",
    description:
      "An undercover cop and a mole in the police force race to expose each other in Boston.",
    releaseYear: 2006,
    duration: 151,
    rating: 8.5,
    receivedOscar: true,
    genre: "Crime",
    director: ["Martin Scorsese", "American", 1942],
    cast: [
      ["Leonardo DiCaprio", "Billy Costigan"],
      ["Matt Damon", "Colin Sullivan"],
      ["Jack Nicholson", "Frank Costello"],
    ],
    review: ["Liza Mendoza", 5, "Tense all the way through."],
  },
  {
    title: "Saving Private Ryan",
    description:
      "A squad of soldiers goes behind enemy lines to bring one paratrooper home during World War II.",
    releaseYear: 1998,
    duration: 169,
    rating: 8.6,
    receivedOscar: true,
    genre: "War",
    director: ["Steven Spielberg", "American", 1946],
    cast: [
      ["Tom Hanks", "Captain Miller"],
      ["Matt Damon", "Private Ryan"],
      ["Tom Sizemore", "Sergeant Horvath"],
    ],
    review: ["Pedro Cruz", 5, "The opening scene is unforgettable."],
  },
  {
    title: "The Prestige",
    description:
      "Two rival magicians in Victorian London take their competition to dangerous extremes.",
    releaseYear: 2006,
    duration: 130,
    rating: 8.5,
    receivedOscar: false,
    genre: "Mystery",
    director: ["Christopher Nolan", "British", 1970],
    cast: [
      ["Christian Bale", "Alfred Borden"],
      ["Hugh Jackman", "Robert Angier"],
      ["Michael Caine", "Cutter"],
    ],
    review: ["Mark Villanueva", 5, "Watch it twice to catch every clue."],
  },
  {
    title: "Whiplash",
    description:
      "A young jazz drummer is pushed to his limits by an abusive instructor.",
    releaseYear: 2014,
    duration: 106,
    rating: 8.5,
    receivedOscar: true,
    genre: "Drama",
    director: ["Damien Chazelle", "American", 1985],
    cast: [
      ["Miles Teller", "Andrew Neiman"],
      ["J.K. Simmons", "Terence Fletcher"],
      ["Paul Reiser", "Jim Neiman"],
    ],
    review: ["Grace Bautista", 5, "I was nervous the whole time."],
  },
  {
    title: "La La Land",
    description:
      "A jazz pianist and an aspiring actress chase their dreams in Los Angeles while falling in love.",
    releaseYear: 2016,
    duration: 128,
    rating: 8.0,
    receivedOscar: true,
    genre: "Musical",
    director: ["Damien Chazelle", "American", 1985],
    cast: [
      ["Ryan Gosling", "Sebastian"],
      ["Emma Stone", "Mia"],
      ["John Legend", "Keith"],
    ],
    review: ["Juan Dela Cruz", 4, "Lovely music and a bittersweet story."],
  },
  {
    title: "Oppenheimer",
    description:
      "The story of the physicist who led the development of the atomic bomb and its consequences.",
    releaseYear: 2023,
    duration: 180,
    rating: 8.3,
    receivedOscar: true,
    genre: "Drama",
    director: ["Christopher Nolan", "British", 1970],
    cast: [
      ["Cillian Murphy", "J. Robert Oppenheimer"],
      ["Emily Blunt", "Kitty Oppenheimer"],
      ["Robert Downey Jr.", "Lewis Strauss"],
    ],
    review: ["Maria Santos", 5, "Three hours that fly by."],
  },
  {
    title: "Mad Max: Fury Road",
    description:
      "In a desert wasteland, a drifter and a rebel commander flee a tyrant across a deadly chase.",
    releaseYear: 2015,
    duration: 120,
    rating: 8.1,
    receivedOscar: true,
    genre: "Action",
    director: ["George Miller", "Australian", 1945],
    cast: [
      ["Tom Hardy", "Max Rockatansky"],
      ["Charlize Theron", "Furiosa"],
      ["Nicholas Hoult", "Nux"],
    ],
    review: ["Jose Reyes", 5, "Non-stop action with real stunts."],
  },
  {
    title: "Get Out",
    description:
      "A young Black man visits his girlfriend's family and uncovers a disturbing secret.",
    releaseYear: 2017,
    duration: 104,
    rating: 7.8,
    receivedOscar: true,
    genre: "Horror",
    director: ["Jordan Peele", "American", 1979],
    cast: [
      ["Daniel Kaluuya", "Chris Washington"],
      ["Allison Williams", "Rose Armitage"],
      ["Bradley Whitford", "Dean Armitage"],
    ],
    review: ["Ana Garcia", 4, "Creepy, clever and very original."],
  },
  {
    title: "The Social Network",
    description:
      "The founding of Facebook and the friendships and lawsuits that followed.",
    releaseYear: 2010,
    duration: 120,
    rating: 7.8,
    receivedOscar: true,
    genre: "Drama",
    director: ["David Fincher", "American", 1962],
    cast: [
      ["Jesse Eisenberg", "Mark Zuckerberg"],
      ["Andrew Garfield", "Eduardo Saverin"],
      ["Justin Timberlake", "Sean Parker"],
    ],
    review: ["Liza Mendoza", 4, "Sharp dialogue from beginning to end."],
  },
  {
    title: "Joker",
    description:
      "A struggling comedian slips into madness and becomes a symbol of chaos in Gotham City.",
    releaseYear: 2019,
    duration: 122,
    rating: 8.4,
    receivedOscar: true,
    genre: "Thriller",
    director: ["Todd Phillips", "American", 1970],
    cast: [
      ["Joaquin Phoenix", "Arthur Fleck"],
      ["Robert De Niro", "Murray Franklin"],
      ["Zazie Beetz", "Sophie Dumond"],
    ],
    review: ["Pedro Cruz", 4, "A disturbing and powerful performance."],
  },
  {
    title: "Back to the Future",
    description:
      "A teenager travels to 1955 in a time machine and must make sure his parents fall in love.",
    releaseYear: 1985,
    duration: 116,
    rating: 8.5,
    receivedOscar: true,
    genre: "Sci-Fi",
    director: ["Robert Zemeckis", "American", 1952],
    cast: [
      ["Michael J. Fox", "Marty McFly"],
      ["Christopher Lloyd", "Dr. Emmett Brown"],
      ["Lea Thompson", "Lorraine Baines"],
    ],
    review: ["Mark Villanueva", 5, "Pure fun, a perfect movie."],
  },
];

// ---------- run ----------
const today = new Date().toISOString().split("T")[0];

const seed = async () => {
  await preload();

  let added = 0;
  let skipped = 0;

  for (const m of movies) {
    if (movieTitles.has(normalize(m.title))) {
      console.log("Skipped (already exists): " + m.title);
      skipped++;
      continue;
    }

    const genreId = await getGenreId(m.genre);
    const directorId = await getDirectorId(
      m.director[0],
      m.director[1],
      m.director[2]
    );

    const movieId = await add("movies", "movieId", {
      title: m.title,
      description: m.description,
      releaseYear: m.releaseYear,
      genreId: genreId,
      directorId: directorId,
      duration: m.duration,
      rating: m.rating,
      receivedOscar: m.receivedOscar,
      posterURL: "",
    });

    for (const [actorName, characterName] of m.cast) {
      const actorId = await getActorId(actorName);
      await add("movieActors", "movieActorId", {
        movieId: movieId,
        actorId: actorId,
        characterName: characterName,
      });
    }

    await add("reviews", "reviewId", {
      movieId: movieId,
      reviewerName: m.review[0],
      rating: m.review[1],
      comment: m.review[2],
      reviewDate: today,
    });

    movieTitles.add(normalize(m.title));
    added++;
    console.log("Added: " + m.title + " (movieId " + movieId + ")");
  }

  console.log("");
  console.log("Done! Added " + added + " movies, skipped " + skipped + ".");
};

seed().catch((error) => {
  console.error("Seeding failed:");
  console.error(error);
});
