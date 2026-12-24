export type UnitCategory = 'length' | 'mass' | 'temperature' | 'area' | 'volume' | 'speed' | 'time' | 'data';

type UnitDefinition = { label: string; factor?: number; offset?: number };

export const UNIT_DEFINITIONS: Record<UnitCategory, Record<string, UnitDefinition>> = {
  length: {
    mm: { label: 'Millimetres (mm)', factor: 0.001 },
    cm: { label: 'Centimetres (cm)', factor: 0.01 },
    m: { label: 'Metres (m)', factor: 1 },
    km: { label: 'Kilometres (km)', factor: 1000 },
    in: { label: 'Inches (in)', factor: 0.0254 },
    ft: { label: 'Feet (ft)', factor: 0.3048 },
    yd: { label: 'Yards (yd)', factor: 0.9144 },
    mi: { label: 'Miles (mi)', factor: 1609.344 },
  },
  mass: {
    mg: { label: 'Milligrams (mg)', factor: 0.000001 },
    g: { label: 'Grams (g)', factor: 0.001 },
    kg: { label: 'Kilograms (kg)', factor: 1 },
    t: { label: 'Metric tonnes (t)', factor: 1000 },
    oz: { label: 'Ounces (oz)', factor: 0.028349523125 },
    lb: { label: 'Pounds (lb)', factor: 0.45359237 },
  },
  temperature: {
    c: { label: 'Celsius (°C)' },
    f: { label: 'Fahrenheit (°F)' },
    k: { label: 'Kelvin (K)' },
  },
  area: {
    mm2: { label: 'Square millimetres (mm²)', factor: 0.000001 },
    cm2: { label: 'Square centimetres (cm²)', factor: 0.0001 },
    m2: { label: 'Square metres (m²)', factor: 1 },
    km2: { label: 'Square kilometres (km²)', factor: 1_000_000 },
    ha: { label: 'Hectares (ha)', factor: 10_000 },
    acre: { label: 'Acres', factor: 4046.8564224 },
    ft2: { label: 'Square feet (ft²)', factor: 0.09290304 },
  },
  volume: {
    ml: { label: 'Millilitres (mL)', factor: 0.001 },
    l: { label: 'Litres (L)', factor: 1 },
    m3: { label: 'Cubic metres (m³)', factor: 1000 },
    tsp: { label: 'Teaspoons (US)', factor: 0.00492892159375 },
    tbsp: { label: 'Tablespoons (US)', factor: 0.01478676478125 },
    cup: { label: 'Cups (US)', factor: 0.2365882365 },
    gal: { label: 'Gallons (US)', factor: 3.785411784 },
  },
  speed: {
    ms: { label: 'Metres per second (m/s)', factor: 1 },
    kmh: { label: 'Kilometres per hour (km/h)', factor: 1 / 3.6 },
    mph: { label: 'Miles per hour (mph)', factor: 0.44704 },
    knot: { label: 'Knots (kn)', factor: 0.5144444444 },
  },
  time: {
    ms: { label: 'Milliseconds (ms)', factor: 0.001 },
    s: { label: 'Seconds (s)', factor: 1 },
    min: { label: 'Minutes (min)', factor: 60 },
    h: { label: 'Hours (h)', factor: 3600 },
    day: { label: 'Days', factor: 86400 },
    week: { label: 'Weeks', factor: 604800 },
  },
  data: {
    bit: { label: 'Bits (b)', factor: 0.125 },
    B: { label: 'Bytes (B)', factor: 1 },
    KB: { label: 'Kilobytes (KB)', factor: 1000 },
    MB: { label: 'Megabytes (MB)', factor: 1_000_000 },
    GB: { label: 'Gigabytes (GB)', factor: 1_000_000_000 },
    TB: { label: 'Terabytes (TB)', factor: 1_000_000_000_000 },
    KiB: { label: 'Kibibytes (KiB)', factor: 1024 },
    MiB: { label: 'Mebibytes (MiB)', factor: 1_048_576 },
    GiB: { label: 'Gibibytes (GiB)', factor: 1_073_741_824 },
  },
};

export function convertUnit(value: number, category: UnitCategory, from: string, to: string): number {
  if (!Number.isFinite(value)) throw new Error('Enter a finite number to convert.');
  const units = UNIT_DEFINITIONS[category];
  if (!units || !units[from] || !units[to]) throw new Error('Choose two units from the selected category.');
  if (category === 'temperature') {
    const celsius = from === 'c' ? value : from === 'f' ? (value - 32) * 5 / 9 : value - 273.15;
    return to === 'c' ? celsius : to === 'f' ? celsius * 9 / 5 + 32 : celsius + 273.15;
  }
  return value * (units[from].factor ?? 1) / (units[to].factor ?? 1);
}

export function parseIsoDate(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) throw new Error('Choose a valid date.');
  const timestamp = Date.parse(value + 'T00:00:00.000Z');
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    throw new Error('Choose a real calendar date.');
  }
  return timestamp;
}

export function dateDifference(from: string, to: string): { days: number; weeks: number; monthsApprox: number; yearsApprox: number } {
  const difference = Math.abs(parseIsoDate(to) - parseIsoDate(from));
  const days = Math.round(difference / 86_400_000);
  return { days, weeks: Math.floor(days / 7), monthsApprox: Math.round(days / 30.4375 * 10) / 10, yearsApprox: Math.round(days / 365.2425 * 100) / 100 };
}

export function addCalendarDays(value: string, amount: number): string {
  const timestamp = parseIsoDate(value);
  if (!Number.isSafeInteger(amount) || Math.abs(amount) > 1_000_000) throw new Error('Enter a whole number of days within ±1,000,000.');
  return new Date(timestamp + amount * 86_400_000).toISOString().slice(0, 10);
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/&/gu, ' and ')
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .replace(/-{2,}/gu, '-');
}

export function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

export function decodeBase64(value: string): string {
  const compact = value.replace(/\s+/gu, '');
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.test(compact)) {
    throw new Error('This is not valid standard Base64 text.');
  }
  const binary = atob(compact);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function parseCsv(value: string, delimiter = ','): string[][] {
  if (delimiter.length !== 1 || ![',', ';', '\t'].includes(delimiter)) throw new Error('Choose comma, semicolon or tab as the delimiter.');
  if (value.length > 2_000_000) throw new Error('CSV input is limited to 2 MB of text.');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let closedQuote = false;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (quoted) {
      if (character === '"' && value[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
        closedQuote = true;
      } else {
        cell += character;
      }
      continue;
    }
    if (closedQuote && character !== delimiter && character !== '\r' && character !== '\n' && !/\s/u.test(character)) {
      throw new Error('Unexpected text after a closing quote in the CSV file.');
    }
    if (character === '"' && cell.length === 0 && !closedQuote) {
      quoted = true;
    } else if (character === delimiter) {
      row.push(cell);
      cell = '';
      closedQuote = false;
    } else if (character === '\r' || character === '\n') {
      if (character === '\r' && value[index + 1] === '\n') index += 1;
      row.push(cell);
      if (row.some((item) => item.length) || row.length > 1) rows.push(row);
      row = [];
      cell = '';
      closedQuote = false;
    } else {
      cell += character;
    }
  }
  if (quoted) throw new Error('A quoted CSV cell was not closed.');
  row.push(cell);
  if (row.some((item) => item.length) || row.length > 1) rows.push(row);
  return rows;
}

function csvCell(value: unknown, delimiter: string): string {
  const text = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  return /["\r\n]/u.test(text) || text.includes(delimiter)
    ? '"' + text.replaceAll('"', '""') + '"'
    : text;
}

export function jsonToCsv(value: unknown, delimiter = ','): string {
  if (!Array.isArray(value) || value.length === 0 || value.some((row) => !row || typeof row !== 'object' || Array.isArray(row))) {
    throw new Error('Provide a non-empty JSON array of objects to convert to CSV.');
  }
  const keys = [...new Set(value.flatMap((row) => Object.keys(row as Record<string, unknown>)))];
  if (!keys.length) throw new Error('The JSON objects do not contain any fields.');
  return [keys.map((key) => csvCell(key, delimiter)).join(delimiter),
    ...value.map((row) => keys.map((key) => csvCell((row as Record<string, unknown>)[key], delimiter)).join(delimiter)),
  ].join('\r\n');
}

export function csvToJson(value: string, delimiter = ','): Array<Record<string, string>> {
  const rows = parseCsv(value, delimiter);
  if (rows.length < 2) throw new Error('Include a header row and at least one data row.');
  const headers = rows[0].map((header, index) => header.trim() || 'column_' + (index + 1));
  if (new Set(headers).size !== headers.length) throw new Error('Column names must be unique for JSON conversion.');
  return rows.slice(1).filter((row) => row.some((cell) => cell.length)).map((row) => {
    if (row.length > headers.length) throw new Error('A CSV row contains more values than the header row.');
    return Object.fromEntries(headers.map((header, index) => [header, row[index] ?? '']));
  });
}

function escapeXmlText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function escapeXmlAttribute(value: string): string {
  return escapeXmlText(value).replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

export function formatXml(value: string, indentSize = 2): string {
  if (!value.trim()) throw new Error('Paste XML content to format.');
  if (value.length > 1_000_000) throw new Error('XML input is limited to 1 MB.');
  if (typeof DOMParser === 'undefined') throw new Error('XML parsing is not available in this browser.');
  const document = new DOMParser().parseFromString(value, 'application/xml');
  if (document.querySelector('parsererror')) throw new Error('The XML is not well-formed. Check the tags and attributes.');
  const pad = (depth: number) => ' '.repeat(depth * indentSize);

  function render(node: Node, depth: number): string {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const attrs = Array.from(element.attributes).map((attribute) => ' ' + attribute.name + '="' + escapeXmlAttribute(attribute.value) + '"').join('');
      const children = Array.from(element.childNodes).filter((child) =>
        child.nodeType !== Node.TEXT_NODE || Boolean(child.textContent?.trim()),
      );
      if (!children.length) return pad(depth) + '<' + element.tagName + attrs + '/>';
      const textOnly = children.every((child) => child.nodeType === Node.TEXT_NODE || child.nodeType === Node.CDATA_SECTION_NODE);
      if (textOnly) {
        const inner = children.map((child) => child.nodeType === Node.CDATA_SECTION_NODE ? '<![CDATA[' + (child.textContent ?? '') + ']]>' : escapeXmlText(child.textContent ?? '')).join('');
        return pad(depth) + '<' + element.tagName + attrs + '>' + inner + '</' + element.tagName + '>';
      }
      return [pad(depth) + '<' + element.tagName + attrs + '>', ...children.map((child) => render(child, depth + 1)), pad(depth) + '</' + element.tagName + '>'].join('\n');
    }
    if (node.nodeType === Node.COMMENT_NODE) return pad(depth) + '<!--' + (node.textContent ?? '') + '-->';
    if (node.nodeType === Node.PROCESSING_INSTRUCTION_NODE) return pad(depth) + '<?' + (node as ProcessingInstruction).target + ' ' + (node as ProcessingInstruction).data + '?>';
    return '';
  }

  return Array.from(document.childNodes).map((node) => render(node, 0)).filter(Boolean).join('\n') + '\n';
}

export function hexToRgb(hex: string): [number, number, number] {
  if (!/^#?[0-9a-f]{6}$/iu.test(hex)) throw new Error('Enter a six-digit HEX colour.');
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((index) => Number.parseInt(clean.slice(index, index + 2), 16)) as [number, number, number];
}

export function rgbToHex(red: number, green: number, blue: number): string {
  const values = [red, green, blue];
  if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 255)) throw new Error('RGB values must be whole numbers from 0 to 255.');
  return '#' + values.map((value) => value.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function rgbToHsl(red: number, green: number, blue: number): [number, number, number] {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return [Math.round(hue), Math.round(saturation * 100), Math.round(lightness * 100)];
}

export function buildGradientCss(angle: number, stops: readonly { color: string; position: number }[]): string {
  if (!Number.isFinite(angle) || angle < 0 || angle > 360) throw new Error('Choose an angle between 0 and 360 degrees.');
  if (stops.length < 2 || stops.length > 6) throw new Error('A gradient needs between two and six colour stops.');
  if (stops.some((stop) => !/^#[0-9a-f]{6}$/iu.test(stop.color) || !Number.isFinite(stop.position) || stop.position < 0 || stop.position > 100)) {
    throw new Error('Each stop needs a valid HEX colour and a position from 0 to 100%.');
  }
  return 'linear-gradient(' + angle + 'deg, ' + stops.map((stop) => stop.color.toUpperCase() + ' ' + stop.position + '%').join(', ') + ')';
}


/** Small scientific expression evaluator; never evaluates JavaScript source. */
export function calculateExpression(source: string): number {
  if (!source.trim()) throw new Error('Enter a calculation first.');
  if (source.length > 180) throw new Error('Keep a calculation under 180 characters.');
  const tokenPattern = /\s*([0-9]+(?:\.[0-9]*)?(?:e[+-]?[0-9]+)?|\.[0-9]+(?:e[+-]?[0-9]+)?|[a-z]+|\*\*|[()+\-*/%,])/iy;
  const tokens: string[] = [];
  let offset = 0;
  while (offset < source.length) {
    if (!source.slice(offset).trim()) break;
    tokenPattern.lastIndex = offset;
    const match = tokenPattern.exec(source);
    if (!match) throw new Error('Use numbers, brackets and supported maths operators only.');
    tokens.push(match[1].toLowerCase());
    offset = tokenPattern.lastIndex;
    if (tokens.length > 100) throw new Error('This calculation has too many parts.');
  }

  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const functions: Record<string, (values: number[]) => number> = {
    abs: ([value]) => Math.abs(value),
    sqrt: ([value]) => Math.sqrt(value),
    round: ([value]) => Math.round(value),
    floor: ([value]) => Math.floor(value),
    ceil: ([value]) => Math.ceil(value),
    sin: ([value]) => Math.sin(value),
    cos: ([value]) => Math.cos(value),
    tan: ([value]) => Math.tan(value),
    log: ([value]) => Math.log10(value),
    ln: ([value]) => Math.log(value),
    min: (values) => Math.min(...values),
    max: (values) => Math.max(...values),
  };

  function primary(): number {
    const token = take();
    if (token === undefined) throw new Error('The calculation is incomplete.');
    if (token === '(') {
      const value = expression();
      if (take() !== ')') throw new Error('Add a closing bracket.');
      return value;
    }
    if (token === 'pi') return Math.PI;
    if (token === 'e') return Math.E;
    if (/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/u.test(token)) return Number(token);
    if (functions[token]) {
      if (take() !== '(') throw new Error('Use ' + token + '(...) for a function.');
      const values = [expression()];
      while (peek() === ',') {
        take();
        values.push(expression());
      }
      if (take() !== ')') throw new Error('Add a closing bracket after ' + token + '().');
      if ((token === 'min' || token === 'max') ? values.length < 2 : values.length !== 1) {
        throw new Error(token + ' expects ' + (token === 'min' || token === 'max' ? 'at least two' : 'one') + ' argument(s).');
      }
      if (['sqrt', 'log', 'ln'].includes(token) && values[0] < 0 || ['log', 'ln'].includes(token) && values[0] === 0) {
        throw new Error('This function needs a positive input.');
      }
      return functions[token](values);
    }
    throw new Error('Unexpected value: ' + token);
  }

  function unary(): number {
    if (peek() === '+') {
      take();
      return unary();
    }
    if (peek() === '-') {
      take();
      return -unary();
    }
    return primary();
  }

  function power(): number {
    const base = unary();
    if (peek() === '**') {
      take();
      return base ** power();
    }
    return base;
  }

  function term(): number {
    let value = power();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const operator = take();
      const right = power();
      if ((operator === '/' || operator === '%') && right === 0) throw new Error('Division by zero is not allowed.');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  }

  function expression(): number {
    let value = term();
    while (peek() === '+' || peek() === '-') {
      const operator = take();
      const right = term();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }

  const result = expression();
  if (position !== tokens.length) throw new Error('Unexpected token: ' + peek());
  if (!Number.isFinite(result)) throw new Error('The result is outside the supported number range.');
  return result;
}
