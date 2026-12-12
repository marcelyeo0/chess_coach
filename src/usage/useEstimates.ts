import { useEffect, useState } from 'react';
import { api, type EstimatesResponse } from '../api/client';

/** Cost estimates from the server; null while loading, 'error' when unreachable. */
export function useEstimates(): EstimatesResponse | null | 'error' {
  const [estimates, setEstimates] = useState<EstimatesResponse | null | 'error'>(null);
  useEffect(() => {
    let cancelled = false;
    api
      .estimates()
      .then((e) => {
        if (!cancelled) setEstimates(e);
      })
      .catch(() => {
        if (!cancelled) setEstimates('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return estimates;
}
