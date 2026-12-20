import { useCallback, useEffect, useState } from 'react';

export const useResource = (loader, pollMs = 0) => {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ data, error: null, loading: false }); },
      (error) => { if (!controller.signal.aborted) setState({ data: null, error, loading: false }); },
    );
    return () => controller.abort();
  }, [loader, revision]);
  useEffect(() => {
    if (!pollMs) return undefined;
    const controller = new AbortController();
    const poll = () => {
      if (document.hidden) return;
      loader(controller.signal).then(
        (data) => {
          if (!controller.signal.aborted) setState((current) => (current.data ? { data, error: null, loading: false } : current));
        },
        () => {}, // 다음 주기에 다시 확인하고, 보고 있던 화면은 유지합니다.
      );
    };
    const timer = window.setInterval(poll, pollMs);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [loader, pollMs]);
  const reload = useCallback(() => {
    setState({ data: null, error: null, loading: true });
    setRevision((value) => value + 1);
  }, []);
  return { ...state, reload };
};
