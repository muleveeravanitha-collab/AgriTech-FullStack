const crypto = require('crypto');

function formatDatePart(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function generatePrefixedId(prefix) {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${formatDatePart()}-${rand}`;
}

module.exports = {
  generateOrderNumber: () => generatePrefixedId('ORD'),
  generateComplaintId: () => generatePrefixedId('CMP'),
};
