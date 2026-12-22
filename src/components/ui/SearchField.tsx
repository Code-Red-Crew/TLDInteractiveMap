import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

interface SearchOption {
  id: string;
  name: string;
  detail: string;
}

interface SearchFieldProps {
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
  /** What the query found. */
  options: readonly SearchOption[];
  emptyMessage: string;
  onSelect: (id: string) => void;
  onFocus: () => void;
}

/** Text field with a list of results that can be used with the mouse, touch or keyboard. */
export function SearchField({
  label,
  query,
  onQueryChange,
  options,
  emptyMessage,
  onSelect,
  onFocus,
}: SearchFieldProps) {
  const listId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeOption = useRef<HTMLLIElement>(null);
  const hasQuery = query.trim() !== '';
  const isOpen = hasQuery && options.length > 0;
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    activeOption.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const changeQuery = (value: string) => {
    setActiveIndex(0);
    onQueryChange(value);
  };

  const select = (id: string) => {
    changeQuery('');
    onSelect(id);
  };

  const handleKey = (event: KeyboardEvent) => {
    const active = options[activeIndex];
    if (event.key === 'Escape') changeQuery('');
    else if (!isOpen) return;
    else if (event.key === 'ArrowDown') setActiveIndex((activeIndex + 1) % options.length);
    else if (event.key === 'ArrowUp')
      setActiveIndex((activeIndex + options.length - 1) % options.length);
    else if (event.key === 'Enter' && active) select(active.id);
    else return;
    event.preventDefault();
  };

  return (
    <div className="search-field">
      <label className="text-field">
        <span className="visually-hidden">{label}</span>
        <input
          type="text"
          placeholder={label}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={handleKey}
          onFocus={onFocus}
        />
      </label>
      <ul id={listId} role="listbox" aria-label={label} hidden={!isOpen}>
        {hasQuery &&
          options.map(({ id, name, detail }, index) => (
            <li
              key={id}
              id={optionId(index)}
              ref={index === activeIndex ? activeOption : undefined}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => select(id)}
            >
              {name}
              <span>{detail}</span>
            </li>
          ))}
      </ul>
      <p role="status">{hasQuery && options.length === 0 && emptyMessage}</p>
    </div>
  );
}
