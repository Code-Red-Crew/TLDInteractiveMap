import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { listPlacement } from '../../utils/listPlacement';
import { nextStartingWith } from '../../utils/nextStartingWith';

export interface SelectOption<T extends string> {
  id: T;
  name: string;
}

export interface SelectMenuProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (id: T) => void;
}

/**
 * Button that shows the chosen option and opens a list of all of them. Our own instead of the browser's
 * `<select>`, whose list many browsers do not let us style. The focus stays on the button.
 */
export function SelectMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  children,
}: SelectMenuProps<T> & {
  /** What the button shows. */
  children: ReactNode;
}) {
  const listId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const activeOption = useRef<HTMLLIElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const optionId = (index: number) => `${listId}-${index}`;

  // As a popover the list lies over everything, also over dialogs, and is not cut off by what it is in.
  useLayoutEffect(() => {
    if (!isOpen || !button.current || !list.current) return;
    const field = button.current.getBoundingClientRect();
    const { isAbove, offset, maxHeight, maxWidth } = listPlacement(field, {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    Object.assign(list.current.style, {
      left: `${field.left}px`,
      top: isAbove ? 'auto' : `${offset}px`,
      bottom: isAbove ? `${offset}px` : 'auto',
      minWidth: `${field.width}px`,
      maxWidth: `${maxWidth}px`,
      maxHeight: `${maxHeight}px`,
    });
    list.current.showPopover();
    // Keeps the focus on the button. Not through React, which does not see this event in panels on the map:
    // Leaflet stops it there.
    list.current.addEventListener('mousedown', (event) => event.preventDefault());
  }, [isOpen]);

  useLayoutEffect(() => {
    if (isOpen) activeOption.current?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]);

  // The list does not move along with the field, so it closes when the field moves. A scroll from just before
  // it opened is also reported late, and changes nothing.
  useEffect(() => {
    if (!isOpen) return;
    const top = button.current?.getBoundingClientRect().top;
    const closeIfMoved = () => {
      if (button.current?.getBoundingClientRect().top !== top) setOpen(false);
    };
    const closeNow = () => setOpen(false);
    window.addEventListener('scroll', closeIfMoved, true);
    window.addEventListener('resize', closeNow);
    return () => {
      window.removeEventListener('scroll', closeIfMoved, true);
      window.removeEventListener('resize', closeNow);
    };
  }, [isOpen]);

  const open = () => {
    setActiveIndex(
      Math.max(
        0,
        options.findIndex(({ id }) => id === value),
      ),
    );
    setOpen(true);
  };

  const choose = (id: T | undefined) => {
    setOpen(false);
    if (id !== undefined && id !== value) onChange(id);
  };

  const handleKey = (event: KeyboardEvent) => {
    const { key } = event;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const last = options.length - 1;
    if (!isOpen) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) return;
      open();
    } else if (key === 'Escape') setOpen(false);
    else if (key === 'Enter' || key === ' ') choose(options[activeIndex]?.id);
    else if (key === 'ArrowDown') setActiveIndex(Math.min(last, activeIndex + 1));
    else if (key === 'ArrowUp') setActiveIndex(Math.max(0, activeIndex - 1));
    else if (key === 'Home') setActiveIndex(0);
    else if (key === 'End') setActiveIndex(last);
    else if (key.length === 1) {
      const names = options.map(({ name }) => name);
      setActiveIndex(nextStartingWith(names, key, activeIndex));
    } else return;
    event.preventDefault();
    // Escape closes only the list, not also the dialog or panel around it.
    event.stopPropagation();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="select-menu"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
        onClick={({ currentTarget }) => {
          // Safari does not focus a button that is clicked, and the list closes when the focus leaves.
          currentTarget.focus();
          if (isOpen) setOpen(false);
          else open();
        }}
        onKeyDown={handleKey}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      {isOpen && (
        <ul
          ref={list}
          id={listId}
          className="select-list"
          role="listbox"
          aria-label={label}
          popover="manual"
        >
          {options.map(({ id, name }, index) => (
            <li
              key={id}
              id={optionId(index)}
              ref={index === activeIndex ? activeOption : undefined}
              role="option"
              aria-selected={id === value}
              data-active={index === activeIndex}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => choose(id)}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
