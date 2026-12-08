import { NativeSelect } from '@/components/ui/input';
import { NOTE_MODELS } from '@/components/notes/NoteDialog';
import { useUiStore } from '@/stores/useUiStore';

export function NotesSettingsSection() {
  const model = useUiStore((s) => s.notesModel);
  const setModel = useUiStore((s) => s.setNotesModel);
  return (
    <div className="flex flex-col gap-2 py-4">
      <label htmlFor="notes-model" className="text-sm font-medium">Default model</label>
      <p id="notes-model-hint" className="text-xs text-muted-foreground">
        The model the Notes assistant uses, through the <code>claude</code> CLI. You can switch it for one note in the dialog.
      </p>
      <NativeSelect id="notes-model" aria-describedby="notes-model-hint" className="w-48"
        value={NOTE_MODELS.some((m) => m.value === model) ? model : 'haiku'} onChange={(e) => setModel(e.target.value)}>
        {NOTE_MODELS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
      </NativeSelect>
    </div>
  );
}
