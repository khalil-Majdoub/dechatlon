import { Check } from 'lucide-react';
import { SPORTING_PROFILES, type SportingProfile } from './sportingProfiles';

interface SportingProfileSelectorProps {
  selectedProfile: string;
  onSelect: (profile: SportingProfile) => void;
}

export function SportingProfileSelector({
  selectedProfile,
  onSelect,
}: SportingProfileSelectorProps) {
  return (
    <div className="profile-options" role="group" aria-label="Choisir mon profil sportif">
      {SPORTING_PROFILES.map((profile) => {
        const selected = profile.id === selectedProfile;
        return (
          <button
            className={`profile-option${selected ? ' is-selected' : ''}`}
            key={profile.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(profile)}
          >
            <span className="profile-option-copy">
              <span className="profile-option-title">{profile.title}</span>
              <span className="profile-option-description">{profile.description}</span>
            </span>
            <span className="profile-option-check" aria-hidden="true">
              {selected && <Check size={15} strokeWidth={2.5} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
