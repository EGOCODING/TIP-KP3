import { ApiError } from './errors.js';

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseFilters(searchParams) {
  const allowed = new Set(['completed', 'priority', 'categoryId', 'q']);
  for (const key of searchParams.keys()) {
    if (!allowed.has(key) || searchParams.getAll(key).length !== 1) throw new ApiError(400, 'INVALID_QUERY', `Некорректный параметр: ${key}.`);
  }
  const completedRaw = searchParams.has('completed') ? searchParams.get('completed') : null;
  const priorityRaw = searchParams.has('priority') ? searchParams.get('priority') : null;
  const categoryRaw = searchParams.has('categoryId') ? searchParams.get('categoryId') : null;
  const qRaw = searchParams.get('q') ?? '';
  if (completedRaw !== null && completedRaw !== 'true' && completedRaw !== 'false') throw new ApiError(400, 'INVALID_QUERY', 'Некорректный статус.');
  if (priorityRaw !== null && !['low', 'medium', 'high'].includes(priorityRaw)) throw new ApiError(400, 'INVALID_QUERY', 'Некорректный приоритет.');
  if (categoryRaw !== null && parsePositiveId(categoryRaw) === null) throw new ApiError(400, 'INVALID_QUERY', 'Некорректная категория.');
  const q = qRaw.trim();
  if (q.length > 100) throw new ApiError(400, 'INVALID_QUERY', 'Поиск не должен превышать 100 символов.');
  return { completed: completedRaw === null ? null : completedRaw === 'true', priority: priorityRaw, categoryId: categoryRaw === null ? null : Number(categoryRaw), q };
}
