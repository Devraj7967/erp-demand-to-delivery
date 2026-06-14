import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  const companyId =
    typeof user.companyId === 'object' && user.companyId?._id ? user.companyId._id : user.companyId;

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      companyId: companyId || null
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );
};

export const generateTokenPayload = (user) => ({
  token: generateToken(user),
  expiresIn: '7d'
});

export default generateToken;
