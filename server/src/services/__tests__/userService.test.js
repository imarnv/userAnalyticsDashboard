jest.mock('../../models/userModel', () => ({
  getUserById: jest.fn(),
  getDemoUser: jest.fn(),
}));

const { getUserProfile, getDemoUserProfile } = require('../userService');
const { getUserById, getDemoUser } = require('../../models/userModel');
const AppError = require('../../utils/AppError');

describe('userService', () => {
  afterEach(() => jest.clearAllMocks());

  describe('getUserProfile', () => {
    const mockUser = {
      user_id: 1,
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
    };

    it('returns own profile when no requestedId', async () => {
      getUserById.mockResolvedValue(mockUser);
      const result = await getUserProfile({ user_id: 1 }, null);
      expect(getUserById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it('allows requesting own profile by explicit id', async () => {
      getUserById.mockResolvedValue(mockUser);
      const result = await getUserProfile({ user_id: 1 }, 1);
      expect(result).toEqual(mockUser);
    });

    it('allows admin to request another user profile', async () => {
      getUserById.mockResolvedValue(mockUser);
      const result = await getUserProfile({ user_id: 99, role: 'admin' }, 1);
      expect(getUserById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it('throws 403 for non-admin requesting another user', async () => {
      await expect(
        getUserProfile({ user_id: 2 }, 1)
      ).rejects.toThrow(AppError);
      await expect(
        getUserProfile({ user_id: 2 }, 1)
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('throws 404 when user not found', async () => {
      getUserById.mockResolvedValue(null);
      await expect(
        getUserProfile({ user_id: 999 }, null)
      ).rejects.toThrow(AppError);
      await expect(
        getUserProfile({ user_id: 999 }, null)
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getDemoUserProfile', () => {
    it('returns demo user from model', () => {
      getDemoUser.mockReturnValue({ user_id: 1, first_name: 'Demo' });
      const result = getDemoUserProfile();
      expect(getDemoUser).toHaveBeenCalled();
      expect(result).toEqual({ user_id: 1, first_name: 'Demo' });
    });
  });
});
