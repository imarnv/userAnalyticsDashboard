const prisma = require('../prisma');

/**
 * @typedef {Object} UserProfile
 * @property {number}      user_id
 * @property {string}      first_name
 * @property {string}      last_name
 * @property {string}      email
 * @property {string}      auth_provider
 * @property {Date|null}   password_changed_at
 */

/** @param {number} userId @returns {Promise<UserProfile|null>} */
async function getUserById(userId) {
  return prisma.users.findUnique({
    where: { user_id: Number(userId) },
    select: {
      user_id: true,
      first_name: true,
      last_name: true,
      email: true,
      auth_provider: true,
      password_changed_at: true,
    },
  });
}

/** Returns a hardcoded demo user (dev only). */
function getDemoUser() {
  return {
    user_id: 1,
    first_name: 'Demo',
    last_name: 'User',
    email: 'demo@example.com',
    auth_provider: 'email',
    password_changed_at: new Date().toISOString(),
  };
}

module.exports = { getUserById, getDemoUser };