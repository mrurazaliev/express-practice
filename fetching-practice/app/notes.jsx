'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getNotes, createNote, deleteNote } from '@/app/lib/notes-api';

export default function Notes() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');

  const { data: notes, isPending, error } = useQuery({
    queryKey: ['notes'],
    queryFn: getNotes,
  });

  const addMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setTitle('');
    },
  });

  const deleteMutation=useMutation({
    mutationFn:deleteNote,
        onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
        }
        
  })

  if (isPending) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); addMutation.mutate({ title }); }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <button disabled={addMutation.isPending}>Add</button>
      </form>

      <div>
        {notes.map((n) => (
          <div key={n.id}>{n.title} {n.done ? '✅' : ''}
          <button onClick={()=>deleteMutation.mutate(n.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}