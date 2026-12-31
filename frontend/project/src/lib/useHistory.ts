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
      .from('crop_predictions')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setDbOk(false);
          return;
        }
        setDbOk(true);
        setRows((data as HistoryRow[]) ?? []);
      });
  }, []);

  const add = useCallback(
    async (city: string | null, input: SoilClimate, topCrop: string, match: number) => {
      const payload = {
        city,
        n: input.N,
        p: input.P,
        k: input.K,
        ph: input.ph,
        temperature: input.temperature,
        humidity: input.humidity,
        rainfall: input.rainfall,
        top_crop: topCrop,
        match_score: match,
      };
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

      const { data, error } = await supabase
        .from('crop_predictions')
        .insert(payload)
        .select()
        .maybeSingle();
      if (error || !data) {
        setDbOk(false);
        setRows((prev) => [lsRow, ...prev]);
        return;
      }
      setDbOk(true);
      setRows((prev) => [data as HistoryRow, ...prev]);
    },
    []
  );

  const remove = useCallback(
    async (id: string) => {
      setRows((prev) => {
        const next = prev.filter((r) => r.id !== id);
        return next;
      });
      localStorage.setItem(
        LS_KEY,
        JSON.stringify(fromLocalStorage().filter((r) => r.id !== id))
      );
      await supabase.from('crop_predictions').delete().eq('id', id);
    },
    []
  );

  return { rows, add, remove, dbOk };
}
