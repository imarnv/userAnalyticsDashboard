const { getUserById, getDemoUser } = require('../models/userModel');
const AppError = require('../utils/AppError');

/**
 * @typedef {import('../models/userModel').UserProfile} UserProfile
 * @typedef {{ user_id: number, role?: string }} RequestingUser
 */

/** @param {RequestingUser} requestingUser @param {number|null} requestedId @returns {Promise<UserProfile>} */
async function getUserProfile(requestingUser, requestedId) {
  const targetId = requestedId ?? requestingUser.user_id;

  if (requestedId && requestedId !== requestingUser.user_id && requestingUser.role !== 'admin') {
    throw new AppError('Forbidden: Cannot access another user\'s data', 403);
  }

  const user = await getUserById(targetId);
  if (!user) throw new AppError('User not found', 404);
  return user;
}

/** Synchronous — getDemoUser returns a plain object.
 * @returns {UserProfile}
 */
function getDemoUserProfile() {
  return getDemoUser();
}

module.exports = { getUserProfile, getDemoUserProfile };
