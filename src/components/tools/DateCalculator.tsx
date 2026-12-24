import { useMemo, useState } from 'react';
import { CalendarDays, CalendarPlus, CalendarRange } from 'lucide-react';
import { addCalendarDays, dateDifference } from '../../lib/extra-tools';

function todayUtc() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function DateCalculator() {
  const [from, setFrom] = useState(todayUtc());
  const [to, setTo] = useState(todayUtc());
  const [base, setBase] = useState(todayUtc());
  const [amount, setAmount] = useState('30');
  const difference = useMemo(() => {
    try { return { value: dateDifference(from, to) }; }
    catch (error) { return { error: error instanceof Error ? error.message : 'Choose valid dates.' }; }
  }, [from, to]);
  const added = useMemo(() => {
    try { return { value: addCalendarDays(base, Number(amount)) }; }
    catch (error) { return { error: error instanceof Error ? error.message : 'Choose a valid date and day count.' }; }
  }, [base, amount]);

  return <div>
    <div className="workspace-title"><div><h2>Make dates easier to plan.</h2><p>Find the time between two dates or work out a date a set number of days away.</p></div><span className="tool-icon"><CalendarDays size={17}/></span></div>
    <section className="result-panel" style={{ marginTop: 0 }}>
      <div className="workspace-title"><div><h3>Days between dates</h3><p>Counts full calendar days; the start date is not counted twice.</p></div><CalendarRange size={19}/></div>
      <div className="form-row">
        <div className="form-group"><label className="field-label" htmlFor="date-from">Start date</label><input className="field" id="date-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)}/></div>
        <div className="form-group"><label className="field-label" htmlFor="date-to">End date</label><input className="field" id="date-to" type="date" value={to} onChange={(event) => setTo(event.target.value)}/></div>
      </div>
      {difference.value !== undefined ? <div className="date-answer"><strong>{difference.value.days.toLocaleString('en-US')}</strong><span>calendar days apart</span><div className="stats-inline"><span>Weeks: <b>{difference.value.weeks}</b></span><span>Approx. months: <b>{difference.value.monthsApprox}</b></span><span>Approx. years: <b>{difference.value.yearsApprox}</b></span></div></div> : <p className="status-message error">{difference.error}</p>}
    </section>
    <section className="result-panel">
      <div className="workspace-title"><div><h3>Add or subtract days</h3><p>Calculate a date in the past or future.</p></div><CalendarPlus size={19}/></div>
      <div className="form-row">
        <div className="form-group"><label className="field-label" htmlFor="date-base">Starting date</label><input className="field" id="date-base" type="date" value={base} onChange={(event) => setBase(event.target.value)}/></div>
        <div className="form-group"><label className="field-label" htmlFor="date-amount">Days (negative to subtract)</label><input className="field" id="date-amount" type="number" step="1" value={amount} onChange={(event) => setAmount(event.target.value)}/></div>
      </div>
      {'value' in added ? <div className="date-added-result"><span>Resulting date</span><strong>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(added.value + 'T00:00:00Z'))}</strong><code>{added.value}</code></div> : <p className="status-message error">{added.error}</p>}
    </section>
    <p className="privacy-note">Date calculations use calendar dates in UTC, so daylight-saving changes do not add or remove a day.</p>
  </div>;
}
