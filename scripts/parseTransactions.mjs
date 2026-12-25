import fs from 'fs';

const p1 = 'C:\\Users\\ABAROQ-FDK\\.gemini\\antigravity\\brain\\8b1ceff4-093d-4195-8c80-e4f9947ac422\\.system_generated\\logs\\transcript_full.jsonl';
const p2 = 'C:\\Users\\ABAROQ-FDK\\.gemini\\antigravity\\brain\\8b1ceff4-093d-4195-8c80-e4f9947ac422\\.system_generated\\logs\\transcript.jsonl';

const transcriptPath = fs.existsSync(p1) ? p1 : p2;
console.log('Using transcript:', transcriptPath);

const lines = fs.readFileSync(transcriptPath, 'utf8').split('\n');
let targetText = '';

for (const line of lines) {
  if (line.includes('مانده (ریال)') && line.includes('شرح سند')) {
    try {
      const obj = JSON.parse(line);
      const text = obj.content || (obj.tool_calls ? JSON.stringify(obj.tool_calls) : '') || '';
      if (text.includes('مانده (ریال)') && text.length > targetText.length) {
        targetText = text;
      }
    } catch (e) {}
  }
}

if (!targetText) {
  // Try raw search in lines
  for (const line of lines) {
    if (line.length > 5000 && line.includes('یاسمن مقبلی')) {
      try {
        const obj = JSON.parse(line);
        targetText = obj.content || '';
        break;
      } catch (e) {}
    }
  }
}

console.log('Target text found. Length:', targetText.length);

const rows = targetText.split('\n');
const transactions = [];
let startParsing = false;

for (const r of rows) {
  const trimmed = r.trim();
  if (trimmed.includes('مانده (ریال)') && trimmed.includes('شرح سند')) {
    startParsing = true;
    continue;
  }
  if (!startParsing) continue;
  if (!trimmed || trimmed.startsWith('تاریخ صدور')) continue;

  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let j = 0; j < trimmed.length; j++) {
    const c = trimmed[j];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  cols.push(cur.trim());

  if (cols.length >= 7) {
    const balance = parseInt((cols[1] || '').replace(/[^\d-]/g, '') || '0', 10);
    const withdrawal = parseInt((cols[2] || '').replace(/[^\d-]/g, '') || '0', 10);
    const deposit = parseInt((cols[3] || '').replace(/[^\d-]/g, '') || '0', 10);
    
    const last = cols[cols.length - 1];
    const secondLast = cols[cols.length - 2];
    const thirdLast = cols[cols.length - 3];
    
    let rowNum = parseInt(last, 10);
    let date = secondLast;
    if (isNaN(rowNum)) {
      rowNum = parseInt(secondLast, 10);
      date = thirdLast;
    }

    let desc = '';
    for (const col of cols) {
      if (col.length > desc.length && !col.includes('1405/') && !col.includes('1404/') && isNaN(parseInt(col, 10))) {
        desc = col;
      }
    }

    let txType = cols[6] || cols[5] || 'تراکنش';
    if (txType.length < 2 || !isNaN(parseInt(txType, 10))) {
      txType = desc.split(' ')[0] || 'تراکنش';
    }

    if (!isNaN(rowNum) && rowNum > 0) {
      let category = 'سایر';
      let person = '';
      if (desc.includes('خرید از فروشگاه')) category = 'خرید فروشگاهی';
      else if (desc.includes('خرید اینترنتی')) category = 'خرید اینترنتی';
      else if (desc.includes('شارژ')) category = 'شارژ سیم‌کارت';
      else if (desc.includes('اینترنت')) category = 'بسته اینترنت';
      else if (desc.includes('قبض')) category = 'قبض و خدمات';
      else if (desc.includes('کارمزد')) category = 'کارمزد بانکی';
      else if (desc.includes('سود بانکی') || desc.includes('سود علی الحساب')) category = 'سود بانکی';
      else if (desc.includes('برگشت پول') || desc.includes('برگشت وجه')) category = 'برگشت وجه';
      else if (desc.includes('خلافی')) category = 'خدمات خودرو و خلافی';
      else if (deposit > 0) category = 'درآمد و واریزی';
      else if (withdrawal > 0) category = 'انتقال و کارت به کارت';

      const nameMatch = desc.match(/بنام:?\s*([^\-]+?)(?:\s*-|$)/);
      if (nameMatch) {
        person = nameMatch[1].trim();
      }

      const dateParts = (date || '').split(' ')[0].split('/');
      const year = dateParts[0] || '1405';
      const month = dateParts[1] || '01';

      transactions.push({
        id: `tx-${rowNum}`,
        rowNumber: rowNum,
        date: date || '1405/01/01 00:00:00',
        shamsiYear: year,
        shamsiMonth: month,
        description: desc,
        transactionType: txType,
        deposit: isNaN(deposit) ? 0 : deposit,
        withdrawal: isNaN(withdrawal) ? 0 : withdrawal,
        balance: isNaN(balance) ? 0 : balance,
        docNumber: cols[cols.length - 4] || '',
        counterpartyName: person,
        categoryLabel: category
      });
    }
  }
}

transactions.sort((a, b) => a.rowNumber - b.rowNumber);
console.log('Total valid transactions parsed:', transactions.length);

const outPath = 'src/data/transactionsData.ts';
fs.mkdirSync('src/data', { recursive: true });
const fileContent = `import { BankTransaction } from '../types';\n\nexport const INITIAL_TRANSACTIONS: BankTransaction[] = ${JSON.stringify(transactions, null, 2)};\n`;
fs.writeFileSync(outPath, fileContent, 'utf8');
console.log('Successfully saved to', outPath);
