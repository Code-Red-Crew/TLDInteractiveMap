import { useRegisterSW } from 'virtual:pwa-register/react';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';

/** Offers to reload when a new version of the site is ready. */
export function UpdateNotice() {
  const {
    needRefresh: [isUpdateReady, setUpdateReady],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div role="status">
      {isUpdateReady && (
        <div className="update-notice">
          <span>{text.update.ready}</span>
          <Button onClick={() => updateServiceWorker()}>{text.update.reload}</Button>
          <Button onClick={() => setUpdateReady(false)}>{text.update.later}</Button>
        </div>
      )}
    </div>
  );
}
