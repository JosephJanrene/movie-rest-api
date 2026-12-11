require("./firebaseConfig"); // makes sure Firebase Admin is started first
const { getAuth } = require("firebase-admin/auth");

module.exports = getAuth();