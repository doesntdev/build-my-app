import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Dish } from './dish';
import './style.css';

const messages: Record<string, string> = {
  taken: 'Someone else claimed that dish. Pick another.',
  changed: 'That spot changed. Check the list and try again.',
  busy: 'Lots of changes just now. Try again in a minute.',
  claimed: 'You’re on the list! Cancel here if plans change.',
  cancelled: 'Your spot is open again.'
};

function Board() {
  const input = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Dish[]>([]);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Loading the list…');
  const [failed, setFailed] = useState(false);
  async function update(row?: Dish) {
    const nickname = input.current?.value.trim();
    if (row && !row.mine && !nickname) {
      setMessage('Add a nickname first.');
      input.current?.focus();
      return;
    }
    setBusy(true);
    setMessage(row ? 'Saving…' : 'Refreshing…');
    try {
      let result = '';
      if (row) {
        const change = await fetch(`/api/dishes/${row.id}`, {
          method: row.mine ? 'DELETE' : 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({nickname, version:row.version})
        });
        if (!change.ok) throw Error();
        result = (await change.json() as {result:string}).result;
      }
      const list = await fetch('/api/dishes');
      if (!list.ok) throw Error();
      setRows(await list.json());
      setFailed(false);
      setMessage(messages[result] ?? '');
    } catch {
      setFailed(true);
      setMessage('Couldn’t confirm the board. Check cookies and connection, then refresh before retrying.');
    } finally { setBusy(false); }
  }
  useEffect(() => { void update(); }, []);
  const open = rows.filter(row => !row.nickname).length;
  return <main>
    <header><b>The Long Table</b><span>Community kitchen</span></header>
    <section>
      <svg aria-hidden="true" viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="3">
        <ellipse cx="70" cy="92" rx="62" ry="18" fill="#fff9e3"/>
        <path fill="#efa546" d="M22 59h96l-12 31Q70 105 34 90Z"/>
        <ellipse cx="70" cy="59" rx="51" ry="20" fill="#ffd780"/>
        <path d="M35 46l50 30m-30-36 49 32M22 57l34 20m31-36 27 19M32 71l54-30M53 78l53-30M22 59l33-19m30 36 34-18"/>
        <path strokeLinecap="round" d="M53 31c-12-11 9-12 0-22m18 20c-12-11 9-12 0-22m18 24c-12-11 9-12 0-22"/>
      </svg>
      <h1>Sunday potluck</h1><p>Bring a dish to share. We’ll save you a seat.</p>
    </section>
    <label htmlFor="nickname">Your nickname</label>
    <input id="nickname" ref={input} maxLength={24} placeholder="e.g. Sage" aria-describedby="privacy"/>
    <small id="privacy">Visible to everyone with the link. Cancel in this browser for up to 30 days while your cookie lasts.</small>
    <div className="count"><strong>{rows.length ? `${open} of ${rows.length} dishes open` : 'Menu'}</strong>
      <button className="refresh" disabled={busy} onClick={() => update()}>↻ Refresh</button></div>
    <div role="status">{message}</div>
    <ul aria-label="Dishes">{rows.map(row => {
      const action = row.mine ? 'Cancel' : 'Bring';
      return <li key={row.id}><div>{row.dish}
        {row.nickname && <small>{row.nickname}{row.mine ? ' (you)' : ''}</small>}</div>
        {row.nickname && !row.mine ? <span>Claimed</span> :
          <button aria-label={`${action} ${row.dish.toLowerCase()}`} className={row.mine ? 'cancel' : ''}
            aria-disabled={busy || failed} onClick={() => !busy && !failed && update(row)}>{action}</button>}
      </li>;
    })}</ul>
  </main>;
}
createRoot(document.getElementById('root')!).render(<Board/>);
