import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
import { publicUser } from '../middleware/auth.js';
import { AppError } from '../middleware/errors.js';
const dummyHash = await bcrypt.hash('unused-constant-timing-password', 12);
export async function register(data) {
  const passwordHash = await bcrypt.hash(data.password, 12);
  return db.user.create({
    data: { name: data.name, email: data.email, passwordHash, role: 'user' },
    select: { ...publicUser, tokenVersion: true },
  });
}
export async function login(data) {
  const user = await db.user.findUnique({ where: { email: data.email } });
  const ok = await bcrypt.compare(
    data.password,
    user?.passwordHash || dummyHash,
  );
  if (!user || !ok)
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверная почта или пароль');
  const { passwordHash: _hash, ...safe } = user;
  return safe;
}
export function session(user) {
  const { tokenVersion, ...safe } = user;
  return {
    user: safe,
    token: jwt.sign({ version: tokenVersion }, env.JWT_SECRET, {
      subject: user.id,
      expiresIn: '2h',
      algorithm: 'HS256',
      issuer: 'ashvein-api',
      audience: 'ashvein-store',
    }),
    expiresIn: 7200,
  };
}
export const logout = (id) =>
  db.user.update({ where: { id }, data: { tokenVersion: { increment: 1 } } });
