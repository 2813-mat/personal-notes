import { useEffect, Dispatch, SetStateAction } from 'react';
import { Note } from '../types/Notes';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

// SSE events use `id`; our Note type uses `_id` — normalize on arrival
const normalize = (data: any): Note => ({
  _id: data.id ?? data._id,
  title: data.title,
  sections: data.sections,
  createdAt: data.createdAt,
});

export function useNoteSSE(setNotes: Dispatch<SetStateAction<Note[]>>) {
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const es = new EventSource(`${API_URL}/notes/events?token=${token}`);

    es.addEventListener('note:created', (e) => {
      const note = normalize(JSON.parse((e as MessageEvent).data));
      // dedup: local create + SSE event can both arrive
      setNotes((prev) => (prev.some((n) => n._id === note._id) ? prev : [note, ...prev]));
    });

    es.addEventListener('note:updated', (e) => {
      const updated = normalize(JSON.parse((e as MessageEvent).data));
      setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
    });

    es.addEventListener('note:deleted', (e) => {
      const { id } = JSON.parse((e as MessageEvent).data);
      setNotes((prev) => prev.filter((n) => n._id !== id));
    });

    return () => es.close();
  }, [setNotes]);
}
