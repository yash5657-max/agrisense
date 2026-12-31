import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { SoilClimate } from '@/lib/cropEngine';

export interface HistoryRow {
  id: string;
  created_at: string;
  city: string | null;
  N: number;
  P: number;
  K: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  top_crop: string;
  match_score: number;
}

const LS_KEY = 'agrisense-history';

function fromLocalStorage(): HistoryRow[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function useHistory() {
  const [rows, setRows] = useState<HistoryRow[]>(fromLocalStorage);
  const [dbOk, setDbOk] = useState(true);

  useEffect(() => {
    supabase
      .from('predictions')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setDbOk(false);
          return;
        }
        const mapped: HistoryRow[] = (data ?? []).map((r) => ({
          id: r.id,
          created_at: r.created_at,
          city: r.city ?? null,
          N: r.n ?? r.N,
          P: r.p ?? r.P,
          K: r.k ?? r.K,
          ph: r.ph,
          temperature: r.temperature,
          humidity: r.humidity,
          rainfall: r.rainfall,
          top_crop: r.recommended_crop ?? r.top_crop,
          match_score: r.confidence ?? r.match_score,
        }));
        setDbOk(true);
        setRows(mapped);
      });
  }, []);

  const add = useCallback(
    async (city: string | null, input: SoilClimate, topCrop: string, match: number) => {
      const lsRow: HistoryRow = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        city,
        N: input.N,
        P: input.P,
        K: input.K,
        ph: input.ph,
        temperature: input.temperature,
        humidity: input.humidity,
        rainfall: input.rainfall,
        top_crop: topCrop,
        match_score: match,
      };
      localStorage.setItem(LS_KEY, JSON.stringify([lsRow, ...fromLocalStorage()].slice(0, 200)));
      setRows((prev) => [lsRow, ...prev]);
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    localStorage.setItem(
      LS_KEY,
      JSON.stringify(fromLocalStorage().filter((r) => r.id !== id))
    );
    await supabase.from('predictions').delete().eq('id', id);
  }, []);

  return { rows, add, remove, dbOk };
}