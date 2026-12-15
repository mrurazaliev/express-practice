
export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getTodoById(id);

  if (!note) return <p>Заметка не найдена</p>;

  return (
    <div>
      <h1>{note.title}</h1>
      <p>{note.done ? 'Готово' : 'Не готово'}</p>
    </div>
  );
} 