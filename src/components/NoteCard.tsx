import { useEffect, useState } from 'react';
import { Note, NoteSection } from '../types/Notes';
import { updateNote } from '../api/notes';

interface NoteCardProps {
  note: Note;
  onDeleted: (id: string) => void;
  onUpdated: (note: Note) => void;
}

const autoResize = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
};

export default function NoteCard({ note, onDeleted, onUpdated }: NoteCardProps) {
  const [title, setTitle] = useState(note.title);
  const [sections, setSections] = useState<NoteSection[]>(note.sections);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTitle(note.title);
    setSections(note.sections);
    setError('');
  }, [note]);

  const isDirty =
    title !== note.title ||
    JSON.stringify(sections) !== JSON.stringify(note.sections);

  const handleSectionChange = (index: number, field: keyof NoteSection, value: string) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], [field]: value };
    setSections(updated);
  };

  const handleAddSection = () => {
    setSections([...sections, { label: '', content: '' }]);
  };

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const updated = await updateNote(note._id, { title, sections });
      onUpdated(updated);
    } catch {
      setError('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTitle(note.title);
    setSections(note.sections);
    setError('');
  };

  return (
    <div className="note-card">
      <input
        className="edit-title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título da nota"
      />

      {sections.map((section, index) => (
        <div key={index} className="note-section edit-section">
          <div className="edit-section-header">
            <input
              className="edit-label-input"
              value={section.label}
              onChange={(e) => handleSectionChange(index, 'label', e.target.value)}
              placeholder="Label"
            />
            <button
              type="button"
              className="remove-section-btn"
              onClick={() => handleRemoveSection(index)}
              title="Remover seção"
            >
              ✕
            </button>
          </div>
          <textarea
            className="note-section-content"
            value={section.content}
            ref={(el) => autoResize(el)}
            onChange={(e) => {
              handleSectionChange(index, 'content', e.target.value);
              autoResize(e.target);
            }}
            placeholder="Conteúdo"
          />
        </div>
      ))}

      <button type="button" className="add-section-btn" onClick={handleAddSection}>
        + Adicionar seção
      </button>

      {error && <p className="card-error">{error}</p>}

      <div className="note-actions">
        {isDirty && (
          <>
            <button className="edit-btn" onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            <button className="delete-btn" onClick={handleCancel} disabled={saving}>
              Cancelar
            </button>
          </>
        )}
        <button className="delete-btn" onClick={() => onDeleted(note._id)} disabled={saving}>
          Excluir
        </button>
      </div>
    </div>
  );
}
