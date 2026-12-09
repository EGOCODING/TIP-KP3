export default function TaskFilters({ filters, categories, onChange }) {
  const update = (name, value) => onChange({ ...filters, [name]: value });
  function reset() { onChange({ q: '', completed: '', priority: '', categoryId: '' }); }
  return <section aria-label="Фильтры"><h2>Фильтры</h2>
    <label htmlFor="filter-q">Поиск</label><input id="filter-q" value={filters.q} onChange={event => update('q', event.target.value)} />
    <label htmlFor="filter-completed">Статус</label><select id="filter-completed" value={filters.completed} onChange={event => update('completed', event.target.value)}><option value="">Любой</option><option value="false">В работе</option><option value="true">Выполнена</option></select>
    <label htmlFor="filter-priority">Приоритет</label><select id="filter-priority" value={filters.priority} onChange={event => update('priority', event.target.value)}><option value="">Любой</option><option value="low">Низкий</option><option value="medium">Средний</option><option value="high">Высокий</option></select>
    <label htmlFor="filter-category">Категория</label><select id="filter-category" value={filters.categoryId} onChange={event => update('categoryId', event.target.value)}><option value="">Любая</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
    <button type="button" onClick={reset}>Сбросить фильтры</button>
  </section>;
}
