/** The box an editor pastes a copied table into. Reading it needs no
 * button: the table is there as soon as it's pasted. */
import React, { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { parseTable } from './parseTable';
import messages from './messages';

const stop = (event) => event.stopPropagation();

const PasteTable = ({ id, onTable, onBack }) => {
  const intl = useIntl();
  const [failed, setFailed] = useState(false);
  const box = useRef(null);

  // The editor just asked for this box, so typing should land in it.
  useEffect(() => {
    box.current?.focus();
  }, []);

  const read = (source) => {
    const result = parseTable(source);
    setFailed(!result);
    if (result) onTable(result);
  };

  return (
    <div className="juizi-table-paste">
      <label htmlFor={`${id}-paste`}>
        {intl.formatMessage(messages.pasteLabel)}
      </label>
      <textarea
        id={`${id}-paste`}
        ref={box}
        rows={4}
        value=""
        aria-describedby={failed ? `${id}-paste-error` : undefined}
        onChange={(event) => read({ text: event.target.value })}
        onPaste={(event) => {
          event.preventDefault();
          event.stopPropagation();
          read({
            html: event.clipboardData.getData('text/html'),
            text: event.clipboardData.getData('text/plain'),
          });
        }}
        // Volto's form has its own keyboard shortcuts for blocks.
        onKeyDown={stop}
      />
      {failed && (
        <p
          id={`${id}-paste-error`}
          className="juizi-table-paste__error"
          role="alert"
        >
          {intl.formatMessage(messages.pasteNoTable)}
        </p>
      )}
      <button type="button" className="juizi-table-button" onClick={onBack}>
        {intl.formatMessage(messages.pasteBack)}
      </button>
    </div>
  );
};

export default PasteTable;
