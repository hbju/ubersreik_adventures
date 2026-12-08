import React from 'react';
import { Character } from '@wfrp/shared';

interface CharacterSelectorProps {
  characters: Character[];
  selectedCharacterId: string;
  onCharacterSelect: (id: string) => void;
}

const CharacterSelector: React.FC<CharacterSelectorProps> = ({
  characters,
  selectedCharacterId,
  onCharacterSelect,
}) => {
  return (
    <select
      value={selectedCharacterId}
      onChange={(e) => onCharacterSelect(e.target.value)}
      style={{ width: '60%', textAlign: 'end', alignSelf: 'end' }}
    >
      <option value="manual">-- Manual Entry --</option>
      {characters.map(char => (
        <option key={char.id} value={char.id}>
          {char.name}
        </option>
      ))}
    </select>
  );
};

export default CharacterSelector;
