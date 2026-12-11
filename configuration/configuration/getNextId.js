const db = require("./firebaseConfig");

const getNextId = async (collectionName) => {
  const counterRef = db.collection("counters").doc(collectionName);

  return db.runTransaction(async (t) => {
    const snap = await t.get(counterRef);
    const next = snap.exists ? snap.data().current + 1 : 1;
    t.set(counterRef, { current: next });
    return next;
  });
};

module.exports = getNextId;