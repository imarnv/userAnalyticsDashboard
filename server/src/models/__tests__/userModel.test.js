const { getUserById, getDemoUser } = require('../userModel');

jest.mock('../../prisma', () => ({
  users: {
    findUnique: jest.fn(),
  },
}));

const prisma = require('../../prisma');

describe('userModel', () => {
  afterEach(() => jest.clearAllMocks());

  describe('getUserById', () => {
    it('queries prisma with correct where and select', async () => {
      const mockUser = {
        user_id: 5,
        first_name: 'Alice',
        last_name: 'Smith',
        email: 'alice@example.com',
        auth_provider: 'email',
        password_changed_at: null,
      };
      prisma.users.findUnique.mockResolvedValue(mockUser);

      const result = await getUserById(5);

      expect(prisma.users.findUnique).toHaveBeenCalledWith({
        where: { user_id: 5 },
        select: {
          user_id: true,
          first_name: true,
          last_name: true,
          email: true,
          auth_provider: true,
          password_changed_at: true,
        },
      });
      expect(result).toEqual(mockUser);
    });

    it('returns null when user not found', async () => {
      prisma.users.findUnique.mockResolvedValue(null);
      const result = await getUserById(999);
      expect(result).toBeNull();
    });

    it('coerces string userId to number', async () => {
      prisma.users.findUnique.mockResolvedValue(null);
      await getUserById('10');
      expect(prisma.users.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { user_id: 10 } })
      );
    });
  });

  describe('getDemoUser', () => {
    it('returns a demo user profile object', () => {
      const user = getDemoUser();
      expect(user.user_id).toBe(1);
      expect(user.first_name).toBe('Demo');
      expect(user.last_name).toBe('User');
      expect(user.email).toBe('demo@example.com');
      expect(user.auth_provider).toBe('email');
      expect(user.password_changed_at).toBeDefined();
    });

    it('is synchronous', () => {
      const result = getDemoUser();
      // Not a Promise
      expect(result).not.toBeInstanceOf(Promise);
    });
  });
});
