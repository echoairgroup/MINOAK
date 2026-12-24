import { useEffect, useMemo, useState } from 'react';
import { Download, FilePlus2, FileText, Plus, Trash2 } from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

type InvoiceLine = { id: number; description: string; quantity: string; price: string };
const today = new Date().toISOString().slice(0, 10);

function amount(value: number, currency: string) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
}

function safePdfText(value: string) {
  return value.replace(/[^\x20-\x7E]/gu, '?').slice(0, 100);
}

export default function InvoiceBuilder() {
  const [business, setBusiness] = useState('Your business');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [customer, setCustomer] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [number, setNumber] = useState('INV-001');
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [currency, setCurrency] = useState('EUR');
  const [taxRate, setTaxRate] = useState('21');
  const [notes, setNotes] = useState('Thank you for your business.');
  const [lines, setLines] = useState<InvoiceLine[]>([{ id: 1, description: 'Service or product', quantity: '1', price: '100.00' }]);
  const [output, setOutput] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (output) URL.revokeObjectURL(output); }, [output]);

  const totals = useMemo(() => {
    const subtotal = lines.reduce((sum, line) => {
      const quantity = Number(line.quantity);
      const price = Number(line.price);
      return sum + (Number.isFinite(quantity) && Number.isFinite(price) ? quantity * price : 0);
    }, 0);
    const rate = Number(taxRate);
    const tax = subtotal * (Number.isFinite(rate) ? Math.max(0, rate) : 0) / 100;
    return { subtotal, tax, total: subtotal + tax };
  }, [lines, taxRate]);

  function updateLine(id: number, patch: Partial<InvoiceLine>) {
    setLines((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
    setOutput('');
  }

  function addLine() {
    setLines((items) => items.length >= 12 ? items : [...items, { id: Math.max(...items.map((item) => item.id)) + 1, description: '', quantity: '1', price: '0' }]);
    setOutput('');
  }

  async function createPdf() {
    if (!business.trim() || !customer.trim() || !number.trim()) { setNotice('Enter your business name, customer name and invoice number.'); return; }
    if (!invoiceDate || !dueDate || dueDate < invoiceDate) { setNotice('Choose valid dates. The due date cannot be before the invoice date.'); return; }
    const rate = Number(taxRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) { setNotice('Enter a tax rate between 0 and 100%.'); return; }
    const invalid = lines.find((line) => !line.description.trim() || !Number.isFinite(Number(line.quantity)) || Number(line.quantity) <= 0 || Number(line.quantity) > 100000 || !Number.isFinite(Number(line.price)) || Number(line.price) < 0 || Number(line.price) > 1_000_000);
    if (invalid) { setNotice('Each line needs a description, a quantity greater than zero and a valid non-negative unit price.'); return; }
    if (lines.length > 12 || totals.total > 1_000_000_000) { setNotice('This invoice exceeds the supported line or total limit.'); return; }

    setBusy(true); setNotice('');
    try {
      const pdf = await PDFDocument.create();
      const page = pdf.addPage([595.28, 841.89]);
      const regular = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const ink = rgb(0.145, 0.165, 0.15);
      const muted = rgb(0.40, 0.43, 0.40);
      const rust = rgb(0.72, 0.42, 0.31);
      const left = 44;
      const right = 551;
      const write = (value: string, x: number, y: number, size = 10, font = regular, color = ink) =>
        page.drawText(safePdfText(value), { x, y, size, font, color, maxWidth: right - x });
      write('INVOICE', left, 786, 28, bold);
      write(safePdfText(business), 350, 790, 15, bold);
      write(businessAddress, 350, 772, 9, regular, muted);
      write(businessEmail, 350, 758, 9, regular, muted);
      page.drawLine({ start: { x: left, y: 738 }, end: { x: right, y: 738 }, thickness: 1, color: rust });
      write('BILL TO', left, 710, 8, bold, muted);
      write(customer, left, 690, 12, bold);
      write(customerAddress, left, 674, 9, regular, muted);
      write('INVOICE NUMBER', 370, 710, 8, bold, muted);
      write(number, 370, 690, 11, bold);
      write('INVOICE DATE', 370, 665, 8, bold, muted);
      write(invoiceDate, 370, 649, 10);
      write('DUE DATE', 460, 665, 8, bold, muted);
      write(dueDate, 460, 649, 10);

      const tableTop = 602;
      page.drawRectangle({ x: left, y: tableTop - 22, width: right - left, height: 24, color: ink });
      write('DESCRIPTION', left + 9, tableTop - 14, 8, bold, rgb(1,1,1));
      write('QTY', 336, tableTop - 14, 8, bold, rgb(1,1,1));
      write('UNIT PRICE', 386, tableTop - 14, 8, bold, rgb(1,1,1));
      write('TOTAL', 484, tableTop - 14, 8, bold, rgb(1,1,1));
      let y = tableTop - 48;
      lines.forEach((line, index) => {
        const quantity = Number(line.quantity);
        const price = Number(line.price);
        if (index % 2 === 0) page.drawRectangle({ x: left, y: y - 7, width: right - left, height: 25, color: rgb(0.965,0.96,0.94) });
        write(line.description, left + 9, y, 9);
        write(String(quantity), 336, y, 9);
        write(amount(price, currency), 386, y, 9);
        write(amount(quantity * price, currency), 484, y, 9, bold);
        y -= 26;
      });
      y -= 8;
      page.drawLine({ start: { x: 350, y }, end: { x: right, y }, thickness: 0.6, color: muted });
      y -= 21;
      write('Subtotal', 372, y, 9, regular, muted);
      write(amount(totals.subtotal, currency), 478, y, 9, regular);
      y -= 19;
      write('Tax (' + rate + '%)', 372, y, 9, regular, muted);
      write(amount(totals.tax, currency), 478, y, 9, regular);
      y -= 24;
      page.drawRectangle({ x: 360, y: y - 9, width: right - 360, height: 27, color: rgb(0.91,0.92,0.88) });
      write('TOTAL DUE', 372, y, 9, bold);
      write(amount(totals.total, currency), 465, y - 1, 13, bold);
      write('NOTES', left, 190, 8, bold, muted);
      const noteLines = notes.split(/\r?\n/u).slice(0, 4);
      noteLines.forEach((line, index) => write(line, left, 172 - index * 14, 9, regular, muted));
      page.drawLine({ start: { x: left, y: 62 }, end: { x: right, y: 62 }, thickness: 0.6, color: muted });
      write('Created with MINOAK Invoice Builder', left, 45, 8, regular, muted);
      write(number + '  ·  ' + invoiceDate, 410, 45, 8, regular, muted);

      const bytes = await pdf.save();
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
      setOutput(url);
      setNotice('Invoice PDF created. Review the details and local tax requirements before sending it.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not create this invoice PDF.');
    } finally { setBusy(false); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Make a clean invoice PDF.</h2><p>Enter your details, add line items and calculate subtotal, tax and total automatically.</p></div><span className="tool-icon"><FileText size={17}/></span></div>
    <div className="invoice-form-grid">
      <section className="result-panel" style={{ marginTop: 0 }}>
        <strong>Your details</strong>
        <div className="form-group"><label className="field-label" htmlFor="invoice-business">Business / sender name</label><input id="invoice-business" className="field" value={business} onChange={(event) => setBusiness(event.target.value)}/></div>
        <div className="form-group"><label className="field-label" htmlFor="invoice-business-address">Address</label><textarea id="invoice-business-address" className="textarea" rows={2} value={businessAddress} onChange={(event) => setBusinessAddress(event.target.value)}/></div>
        <div className="form-group"><label className="field-label" htmlFor="invoice-business-email">Email</label><input id="invoice-business-email" className="field" type="email" value={businessEmail} onChange={(event) => setBusinessEmail(event.target.value)}/></div>
      </section>
      <section className="result-panel" style={{ marginTop: 0 }}>
        <strong>Customer</strong>
        <div className="form-group"><label className="field-label" htmlFor="invoice-customer">Customer / recipient name</label><input id="invoice-customer" className="field" value={customer} onChange={(event) => setCustomer(event.target.value)}/></div>
        <div className="form-group"><label className="field-label" htmlFor="invoice-customer-address">Customer address</label><textarea id="invoice-customer-address" className="textarea" rows={2} value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)}/></div>
      </section>
    </div>
    <div className="form-row">
      <div className="form-group"><label className="field-label" htmlFor="invoice-number">Invoice number</label><input className="field" id="invoice-number" value={number} onChange={(event) => setNumber(event.target.value)}/></div>
      <div className="form-group"><label className="field-label" htmlFor="invoice-date">Invoice date</label><input className="field" id="invoice-date" type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)}/></div>
      <div className="form-group"><label className="field-label" htmlFor="invoice-due">Due date</label><input className="field" id="invoice-due" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)}/></div>
    </div>
    <div className="result-panel"><div className="result-top"><strong>Line items</strong><span>{lines.length}/12</span></div>
      {lines.map((line, index) => <div className="invoice-line-editor" key={line.id}>
        <div className="form-group"><label className="field-label" htmlFor={'invoice-description-' + line.id}>Description {index + 1}</label><input className="field" id={'invoice-description-' + line.id} value={line.description} onChange={(event) => updateLine(line.id, { description: event.target.value })}/></div>
        <div className="form-group"><label className="field-label" htmlFor={'invoice-qty-' + line.id}>Quantity</label><input className="field" id={'invoice-qty-' + line.id} type="number" min="0.01" step="any" value={line.quantity} onChange={(event) => updateLine(line.id, { quantity: event.target.value })}/></div>
        <div className="form-group"><label className="field-label" htmlFor={'invoice-price-' + line.id}>Unit price</label><input className="field" id={'invoice-price-' + line.id} type="number" min="0" step="0.01" value={line.price} onChange={(event) => updateLine(line.id, { price: event.target.value })}/></div>
        <strong className="invoice-line-total">{amount((Number(line.quantity) || 0) * (Number(line.price) || 0), currency)}</strong>
        {lines.length > 1 && <button className="quiet-button" type="button" aria-label={'Remove line ' + (index + 1)} onClick={() => setLines((items) => items.filter((item) => item.id !== line.id))}><Trash2 size={14}/></button>}
      </div>)}
      <button className="secondary-button" type="button" disabled={lines.length >= 12} onClick={addLine}><Plus size={14}/> Add line item</button>
    </div>
    <div className="invoice-totals">
      <div className="form-group"><label className="field-label" htmlFor="invoice-currency">Currency</label><select className="select" id="invoice-currency" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="EUR">EUR · Euro</option><option value="USD">USD · US dollar</option><option value="GBP">GBP · Pound sterling</option><option value="CAD">CAD · Canadian dollar</option><option value="AUD">AUD · Australian dollar</option></select></div>
      <div className="form-group"><label className="field-label" htmlFor="invoice-tax">Tax rate · %</label><input className="field" id="invoice-tax" type="number" min="0" max="100" step="0.1" value={taxRate} onChange={(event) => setTaxRate(event.target.value)}/></div>
      <div className="invoice-total-breakdown"><span>Subtotal <strong>{amount(totals.subtotal, currency)}</strong></span><span>Tax <strong>{amount(totals.tax, currency)}</strong></span><span className="grand-total">Total due <strong>{amount(totals.total, currency)}</strong></span></div>
    </div>
    <div className="form-group"><label className="field-label" htmlFor="invoice-notes">Notes / payment details</label><textarea id="invoice-notes" className="textarea" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)}/></div>
    <button className="primary-button" type="button" onClick={createPdf} disabled={busy}><FilePlus2 size={14}/>{busy ? 'Creating invoice…' : 'Create invoice PDF'}</button>
    {output && <div className="result-panel"><div className="result-top"><strong>Invoice ready</strong><a className="secondary-button" href={output} download={(number || 'invoice').replace(/[^a-z0-9_-]+/giu, '-') + '.pdf'}><Download size={14}/> Download PDF</a></div></div>}
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">This creates a simple invoice document, not accounting software or tax advice. Check local invoice requirements, tax rates, registration details and payment terms before sending. Data is processed in your browser and is not saved by MINOAK.</p>
  </div>;
}
