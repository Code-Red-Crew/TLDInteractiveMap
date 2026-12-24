import { text } from '../../text_resources';

/** What the lines on the world map mean. */
export function WorldKey() {
  return (
    <ul className="world-key">
      <li>
        <span className="world-key-line" />
        {text.world.way}
      </li>
      <li>
        <span className="world-key-line is-passage" />
        {text.world.passage}
      </li>
    </ul>
  );
}
