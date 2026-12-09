import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function makeDraft(task, categories) {
  return task ? { title: task.title, priority: task.priority, categoryId: String(task.categoryId) } : { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => makeDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  function change(event) { setDraft(previous => ({ ...previous, [event.target.name]: event.target.value })); }
  function submit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    setMessage('');
    if (!result.valid) return;
    const saved = onSave(result.value);
    if (saved) { setDraft(makeDraft(null, categories)); setErrors({}); setMessage('Задача сохранена.'); }
    else setMessage('Не удалось сохранить задачу.');
  }
  return <section aria-label="Форма задачи"><h2>{initialTask ? 'Редактирование задачи' : 'Новая задача'}</h2>
    <form onSubmit={submit} noValidate>
      <label htmlFor="task-title">Название</label>
      <input id="task-title" name="title" value={draft.title} onChange={change} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'task-title-error' : undefined} />
      {errors.title && <p id="task-title-error" role="alert">{errors.title}</p>}
      <label htmlFor="task-priority">Приоритет</label>
      <select id="task-priority" name="priority" value={draft.priority} onChange={change} aria-invalid={Boolean(errors.priority)}>
        <option value="low">Низкий</option><option value="medium">Средний</option><option value="high">Высокий</option>
      </select>{errors.priority && <p role="alert">{errors.priority}</p>}
      <label htmlFor="task-category">Категория</label>
      <select id="task-category" name="categoryId" value={draft.categoryId} onChange={change} aria-invalid={Boolean(errors.categoryId)}>
        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>{errors.categoryId && <p role="alert">{errors.categoryId}</p>}
      <button type="submit">{initialTask ? 'Сохранить изменения' : 'Добавить задачу'}</button>
      {initialTask && <button type="button" onClick={onCancel}>Отмена</button>}
      <p role="status">{message}</p>
    </form>
  </section>;
}
