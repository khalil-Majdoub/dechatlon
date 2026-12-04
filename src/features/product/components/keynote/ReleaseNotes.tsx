import type { KeynoteReleaseNote } from '../../data/keynote';
import { VisionBadge } from './VisionBadge';

export function ReleaseNotes({ notes }: { notes: KeynoteReleaseNote[] }) {
  return (
    <section className="keynote-card keynote-release-notes" aria-labelledby="keynote-release-title">
      <div className="keynote-section-heading">
        <div>
          <p className="keynote-overline">Journal des versions</p>
          <h3 id="keynote-release-title">Notes de mise à jour</h3>
        </div>
        <VisionBadge />
      </div>
      <ol>
        {notes.map((note) => (
          <li key={note.version}>
            <strong>{note.version}</strong>
            <span>{note.note}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
