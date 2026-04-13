import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function SkillsTagInput({ tags = [], setTags }) {
  const [input, setInput] = useState('');

  const addTag = (value) => {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (tag) => setTags(tags.filter(t => t !== tag));

  return (
    <div className="flex flex-wrap gap-1.5 min-h-[40px] w-full bg-gray-50 border-2 border-transparent focus-within:border-purple-200 focus-within:bg-white rounded-xl px-3 py-2 transition-all">
      {tags.map(tag => (
        <span key={tag} className="flex items-center gap-1 bg-purple-100 text-purple-700 text-[10px] font-black italic uppercase px-2 py-1 rounded-lg">
          {tag}
          <button type="button" onClick={() => removeTag(tag)} className="hover:text-purple-900 leading-none">
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        className="flex-1 min-w-[120px] bg-transparent outline-none text-xs font-bold italic text-gray-700 placeholder-gray-300"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addTag(input)}
        placeholder={tags.length === 0 ? 'Type a skill and press Enter...' : ''}
      />
    </div>
  );
}
