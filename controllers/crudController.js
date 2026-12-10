const db = require("../configuration/firebaseConfig");
const getNextId = require("../configuration/getNextId");

const toNum = (v) => {
  const n = Number(v);
  return Number.isNaN(n) ? Number.MAX_SAFE_INTEGER : n;
};

const createCrudController = ({
  collection,
  idField,
  required = [],
  optional = [],
  numeric = [],
  boolean = [],
  defaults = {},
  validate = null,
}) => {
  const ref = db.collection(collection);
  const allFields = [...required, ...optional];

  // Keep only allowed fields and convert their types
  const clean = (body) => {
    const data = {};
    for (const field of allFields) {
      let value = body[field];
      if (value === undefined) continue;

      if (numeric.includes(field)) {
        value = Number(value);
        if (Number.isNaN(value)) return { error: `${field} must be a number` };
      }
      if (boolean.includes(field)) {
        if (value === true || value === "true") value = true;
        else if (value === false || value === "false") value = false;
        else return { error: `${field} must be true or false` };
      }
      data[field] = value;
    }
    return { data };
  };

  // GET all
  const getAll = async (req, res) => {
    try {
      const snapshot = await ref.get();
      const items = snapshot.docs
        .sort((a, b) => toNum(a.id) - toNum(b.id))
        .map((doc) => ({ [idField]: doc.id, ...doc.data() }));
      res.status(200).json(items);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // GET one
  const getById = async (req, res) => {
    try {
      const doc = await ref.doc(req.params.id).get();
      if (!doc.exists) return res.status(404).json({ message: "Not found" });
      res.status(200).json({ [idField]: doc.id, ...doc.data() });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // POST create
  const create = async (req, res) => {
    try {
      const body = req.body || {};

      const missing = required.filter(
        (f) => body[f] === undefined || body[f] === ""
      );
      if (missing.length > 0) {
        return res.status(400).json({ message: `Required: ${missing.join(", ")}` });
      }

      const { data, error } = clean(body);
      if (error) return res.status(400).json({ message: error });

      for (const [field, makeValue] of Object.entries(defaults)) {
        if (data[field] === undefined) data[field] = makeValue();
      }

      if (validate) {
        const problem = await validate(data);
        if (problem) return res.status(400).json({ message: problem });
      }

      const id = await getNextId(collection);
      const record = { [idField]: id, ...data };
      await ref.doc(String(id)).set(record);
      res.status(201).json(record);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // PUT update
  const update = async (req, res) => {
    try {
      const docRef = ref.doc(req.params.id);
      const doc = await docRef.get();
      if (!doc.exists) return res.status(404).json({ message: "Not found" });

      const { data, error } = clean(req.body || {});
      if (error) return res.status(400).json({ message: error });
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "No valid fields to update" });
      }

      if (validate) {
        const problem = await validate(data);
        if (problem) return res.status(400).json({ message: problem });
      }

      await docRef.update(data);
      const updated = await docRef.get();
      res.status(200).json({ message: "Updated", data: updated.data() });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // DELETE
  const remove = async (req, res) => {
    try {
      const docRef = ref.doc(req.params.id);
      const doc = await docRef.get();
      if (!doc.exists) return res.status(404).json({ message: "Not found" });

      await docRef.delete();
      res.status(200).json({ message: "Deleted" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  return { getAll, getById, create, update, remove };
};

module.exports = createCrudController;