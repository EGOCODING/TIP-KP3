import { useCallback, useEffect, useRef, useState } from 'react';

const emptySnapshot = { tasks: [], categories: [], meta: { total: 0 } };

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState(emptySnapshot);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const mounted = useRef(false);
  const mutation = useRef(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      mutation.current?.abort();
      mutation.current = null;
    };
  }, []);

  const { q, completed, priority, categoryId } = filters;
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setStatus('loading');
    setError(null);
    api.loadInitialData({ q, completed, priority, categoryId }, { signal: controller.signal })
      .then(result => {
        if (!active) return;
        setSnapshot(result);
        setStatus('ready');
        setError(null);
      })
      .catch(loadError => {
        if (!active || controller.signal.aborted || loadError?.kind === 'aborted') return;
        setError(loadError);
        setStatus('error');
      });
    return () => { active = false; controller.abort(); };
  }, [api, q, completed, priority, categoryId, revision]);

  const refresh = useCallback(() => setRevision(value => value + 1), []);
  const mutate = useCallback(async operation => {
    if (!mounted.current || mutation.current) return false;
    const controller = new AbortController();
    mutation.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await operation({ signal: controller.signal });
      if (!mounted.current || controller.signal.aborted) return false;
      setRevision(value => value + 1);
      return true;
    } catch (mutationFailure) {
      if (mounted.current && !controller.signal.aborted && mutationFailure?.kind !== 'aborted') setMutationError(mutationFailure);
      return false;
    } finally {
      if (mutation.current === controller) {
        mutation.current = null;
        if (mounted.current) setPending(false);
      }
    }
  }, []);

  const saveTask = useCallback((id, value) => mutate(options => id === null ? api.createTask(value, options) : api.updateTask(id, value, options)), [api, mutate]);
  const toggleTask = useCallback(task => mutate(options => api.setTaskCompleted(task.id, !task.completed, options)), [api, mutate]);
  const deleteTask = useCallback(id => mutate(options => api.deleteTask(id, options)), [api, mutate]);
  const resetData = useCallback(() => mutate(options => api.resetDemoData(options)), [api, mutate]);

  return { snapshot, status, error, mutationError, pending, refresh, saveTask, toggleTask, deleteTask, resetData };
}
