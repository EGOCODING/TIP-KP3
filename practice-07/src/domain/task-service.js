const priorities = new Set(['low', 'medium', 'high']);

export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  const priority = draft?.priority;
  const categoryRaw = draft?.categoryId;
  const categoryId = typeof categoryRaw === 'number' ? categoryRaw : (typeof categoryRaw === 'string' && /^[1-9]\d*$/.test(categoryRaw) ? Number(categoryRaw) : NaN);
  if (!title) errors.title = 'Введите название задачи.';
  else if (title.length > 100) errors.title = 'Название не должно превышать 100 символов.';
  if (!priorities.has(priority)) errors.priority = 'Выберите корректный приоритет.';
  if (!Number.isSafeInteger(categoryId) || !categories.some(category => category.id === categoryId)) errors.categoryId = 'Выберите существующую категорию.';
  if (Object.keys(errors).length) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority, categoryId }, errors: {} };
}

export function selectTasks(tasks, filters) {
  const query = (filters.q ?? '').trim().toLocaleLowerCase('ru-RU');
  return tasks.filter(task => (!query || task.title.toLocaleLowerCase('ru-RU').includes(query))
    && (filters.completed === '' || String(task.completed) === filters.completed)
    && (!filters.priority || task.priority === filters.priority)
    && (!filters.categoryId || String(task.categoryId) === filters.categoryId));
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id <= 0 || tasks.some(task => task.id === id)) throw new Error('Некорректный или занятый id задачи.');
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks, id, value) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId } : task);
}

export function toggleTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.filter(task => task.id !== id);
}
