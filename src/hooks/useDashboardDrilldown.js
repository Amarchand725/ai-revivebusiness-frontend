import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

const DD_KEYS = ['dd_metric', 'dd_from', 'dd_to', 'dd_team', 'dd_user', 'dd_status'];

/**
 * Reads the dashboard drill-down from the URL (set by clicking a dashboard card).
 * `params` are sent to the list API as-is; the backend applies the same query the
 * dashboard used (see backend DashboardDrilldown), so the list matches the card.
 */
export const useDashboardDrilldown = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const queryString = DD_KEYS.map((k) => searchParams.get(k) ?? '').join('|');
  const label = searchParams.get('dd_label') || '';

  const params = useMemo(() => {
    const out = {};
    DD_KEYS.forEach((k) => {
      const v = searchParams.get(k);
      if (v) out[k] = v;
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- queryString captures every dd_* value
  }, [queryString]);

  const active = Boolean(params.dd_metric);

  const clear = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        [...DD_KEYS, 'dd_label'].forEach((k) => next.delete(k));
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return { active, params, label, clear };
};

export default useDashboardDrilldown;
