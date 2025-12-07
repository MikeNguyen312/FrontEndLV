const { Op } = require('sequelize');

const padNumber = (number, length = 3) => number.toString().padStart(length, '0');

const generateNextId = async ({ model, idField, prefix, padLength = 3, transaction }) => {
  const latest = await model.findOne({
    where: {
      [idField]: {
        [Op.like]: `${prefix}%`,
      },
    },
    order: [[idField, 'DESC']],
    attributes: [idField],
    raw: true,
    transaction,
  });

  let nextNumber = 1;
  if (latest && latest[idField]) {
    const numericPart = parseInt(latest[idField].replace(prefix, ''), 10);
    if (!Number.isNaN(numericPart)) {
      nextNumber = numericPart + 1;
    }
  }
  // Ensure uniqueness even if older IDs are not perfectly ordered or data is inconsistent
  // Loop until we find an ID that does not exist in the table
  // Use the same transaction context if provided
  while (true) {
    const candidate = `${prefix}${padNumber(nextNumber, padLength)}`;
    // Check if this ID already exists
    const existing = await model.findByPk(candidate, { transaction });
    if (!existing) {
      return candidate;
    }
    nextNumber += 1;
  }
};

module.exports = {
  generateNextId,
};

