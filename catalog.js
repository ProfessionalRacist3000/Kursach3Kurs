import { db } from '../config/db.js';
import { AppError } from '../middleware/errors.js';
const include = { category: true };
export async function listProducts({ page, limit, q, category, sort }) {
  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(category ? { category: { slug: category } } : {}),
  };
  const orderBy =
    sort === 'price-asc'
      ? { price: 'asc' }
      : sort === 'price-desc'
        ? { price: 'desc' }
        : { createdAt: 'desc' };
  const [data, total] = await db.$transaction([
    db.product.findMany({
      where,
      include,
      orderBy: [orderBy, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.product.count({ where }),
  ]);
  return {
    data,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
export async function product(id) {
  const p = await db.product.findUnique({ where: { id }, include });
  if (!p) throw new AppError(404, 'NOT_FOUND', 'Товар не найден');
  return p;
}
export async function saveProduct(id, data) {
  if (
    data.categoryId &&
    !(await db.category.findUnique({ where: { id: data.categoryId } }))
  )
    throw new AppError(400, 'INVALID_CATEGORY', 'Категория не существует');
  return id
    ? db.product.update({ where: { id }, data, include })
    : db.product.create({ data, include });
}
export async function deleteProduct(id) {
  await db.product.delete({ where: { id } });
}
export const categories = () =>
  db.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
export const category = (id) =>
  db.category.findUniqueOrThrow({
    where: { id },
    include: { products: { orderBy: { name: 'asc' }, take: 100 } },
  });
export const saveCategory = (id, data) =>
  id
    ? db.category.update({ where: { id }, data })
    : db.category.create({ data });
export const deleteCategory = (id) => db.category.delete({ where: { id } });
