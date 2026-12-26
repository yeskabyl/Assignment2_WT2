const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'products.json');

const FIELDS = ['name', 'category', 'price', 'inStock'];
const REQUIRED_FIELDS = ['name', 'category', 'price'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const RULES = {
  name: {
    isValid: isNonEmptyString,
    message: 'name must be a non-empty string',
  },
  category: {
    isValid: isNonEmptyString,
    message: 'category must be a non-empty string',
  },
  price: {
    isValid: (value) => Number.isFinite(value) && value >= 0,
    message: 'price must be a number greater than or equal to 0',
  },
  inStock: {
    isValid: (value) => typeof value === 'boolean',
    message: 'inStock must be a boolean',
  },
};

// Returns a list of problems; an empty list means the data is valid.
// With partial: true (PATCH) only the fields that were sent are checked.
function validate(data, { partial = false } = {}) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return ['request body must be a JSON object'];
  }

  if (partial && !FIELDS.some((field) => field in data)) {
    return [`at least one of these fields is required: ${FIELDS.join(', ')}`];
  }

  const problems = [];
  for (const field of FIELDS) {
    if (field in data) {
      if (!RULES[field].isValid(data[field])) {
        problems.push(RULES[field].message);
      }
    } else if (!partial && REQUIRED_FIELDS.includes(field)) {
      problems.push(`${field} is required`);
    }
  }
  return problems;
}

// Keeps only the fields a client may set, so id and timestamps cannot be overwritten.
function pickFields(data) {
  const picked = {};
  for (const field of FIELDS) {
    if (field in data) {
      const value = data[field];
      picked[field] = typeof value === 'string' ? value.trim() : value;
    }
  }
  return picked;
}

async function readAll() {
  return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
}

async function writeAll(products) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
}

let queue = Promise.resolve();

async function runAfter(previous, task) {
  await previous;
  return task();
}

// Runs file operations one at a time: parallel requests cannot overwrite each
// other's changes or read a half-written file. A failed task still rejects for
// its caller, while allSettled lets the next task run.
function runExclusive(task) {
  const result = runAfter(queue, task);
  queue = Promise.allSettled([result]);
  return result;
}

async function findAll({ category } = {}) {
  const products = await runExclusive(readAll);
  if (category === undefined) {
    return products;
  }
  const wanted = category.trim().toLowerCase();
  return products.filter((product) => product.category.toLowerCase() === wanted);
}

async function findById(id) {
  const products = await runExclusive(readAll);
  return products.find((product) => product.id === id) ?? null;
}

async function create(data) {
  const now = new Date().toISOString();
  const product = {
    id: crypto.randomUUID(),
    ...pickFields(data),
    createdAt: now,
    updatedAt: now,
  };

  await runExclusive(async () => {
    const products = await readAll();
    products.push(product);
    await writeAll(products);
  });
  return product;
}

// Saves the result of change(existing); returns null when the id does not exist.
async function changeById(id, change) {
  return runExclusive(async () => {
    const products = await readAll();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) {
      return null;
    }
    products[index] = change(products[index]);
    await writeAll(products);
    return products[index];
  });
}

async function replace(id, data) {
  return changeById(id, (existing) => ({
    id: existing.id,
    ...pickFields(data),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  }));
}

async function update(id, data) {
  return changeById(id, (existing) => ({
    ...existing,
    ...pickFields(data),
    updatedAt: new Date().toISOString(),
  }));
}

// Returns false when the id does not exist.
async function remove(id) {
  return runExclusive(async () => {
    const products = await readAll();
    const remaining = products.filter((product) => product.id !== id);
    if (remaining.length === products.length) {
      return false;
    }
    await writeAll(remaining);
    return true;
  });
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
