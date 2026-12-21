// Parse on the teacher's device. Only the selected students are sent to the classroom.
async function readRoster(file, grade) {
  let bytes = 0,
    entries = 0;
  const files = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(info) {
      if (++entries > 160 || (bytes += info.originalSize) > 8 * 1024 * 1024)
        throw Error('명단 양식만 담은 파일을 선택하세요.');
      return info.name.startsWith('xl/') && /\.(xml|rels)$/.test(info.name);
    },
  });
  function xml(key) {
    if (!files[key]) throw Error('올바른 엑셀 파일을 선택하세요.');
    const source = fflate.strFromU8(files[key]);
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw Error('일반 엑셀 파일만 사용할 수 있습니다.');
    const doc = new DOMParser().parseFromString(source, 'application/xml');
    if (doc.querySelector('parsererror')) throw Error('엑셀 파일을 읽지 못했습니다.');
    return doc;
  }
  const nodes = (el, name) => Array.from(el.getElementsByTagNameNS('*', name));
  const sheets = nodes(xml('xl/workbook.xml'), 'sheet');
  if (sheets.length !== 1) throw Error('명단 시트 한 장만 넣어 주세요.');
  const id =
    sheets[0].getAttribute('r:id') ||
    Array.from(sheets[0].attributes).find((a) => a.localName === 'id')?.value;
  const target = nodes(xml('xl/_rels/workbook.xml.rels'), 'Relationship')
    .find((n) => n.getAttribute('Id') === id)
    ?.getAttribute('Target');
  if (!target) throw Error('엑셀 시트를 찾을 수 없습니다.');
  const rows = nodes(xml(target.startsWith('/') ? target.slice(1) : 'xl/' + target), 'row');
  const text = (el) =>
    nodes(el, 't')
      .map((t) => t.textContent)
      .join('');
  const strings = files['xl/sharedStrings.xml'] ? nodes(xml('xl/sharedStrings.xml'), 'si').map(text) : [];
  const styles = files['xl/styles.xml'] ? xml('xl/styles.xml') : null;
  const formats = new Map(
    styles
      ? nodes(styles, 'numFmt').map((n) => [n.getAttribute('numFmtId'), n.getAttribute('formatCode')])
      : [],
  );
  const cellStyles = styles ? nodes(styles, 'cellXfs')[0]?.children : null;
  const cells = new Map();
  for (const row of rows) for (const c of nodes(row, 'c')) cells.set(c.getAttribute('r'), c);
  function value(ref, allowFormula = false) {
    const cell = cells.get(ref);
    if (!cell) return '';
    if (!allowFormula && nodes(cell, 'f').length) throw Error(ref + ' 셀의 수식을 값으로 바꿔 주세요.');
    const type = cell.getAttribute('t') || 'n';
    let raw = nodes(cell, 'v')[0]?.textContent ?? '';
    if (type === 's') raw = strings[Number(raw)] || '';
    if (type === 'inlineStr') raw = text(cell);
    if (type === 'n' && raw) {
      raw = raw.replace(/^(\d+)\.0+$/, '$1');
      const fmt = formats.get(cellStyles?.[Number(cell.getAttribute('s') || 0)]?.getAttribute('numFmtId'));
      if (/^0{2,15}$/.test(fmt)) raw = raw.padStart(fmt.length, '0');
    }
    return raw.trim().normalize();
  }
  const result = [];
  if (grade) {
    const groups = new Set();
    for (const ref of cells.keys()) {
      const col = /^([A-Z]+)2$/.exec(ref)?.[1];
      if (!col) continue;
      const m = /^([1-3])학년(\d{1,2})반$/.exec(value(ref).replace(/\s/g, ''));
      if (!m || m[1] !== grade) continue;
      const group = m[2].padStart(2, '0');
      if (group === '00' || groups.has(group)) throw Error('명렬표의 반 번호를 확인하세요.');
      groups.add(group);
      let count = 0,
        line = 5;
      for (; line < 104; line++) {
        const n = value('B' + line, true);
        if (!/^\d+$/.test(n)) break;
        if (+n !== line - 4) throw Error(line + '행의 번호를 확인하세요.');
        const name = value(col + line);
        if (!name) continue;
        result.push([grade + group + n.padStart(2, '0'), name]);
        count++;
      }
      const total = value(col + line, true);
      if (!count || (/^\d+$/.test(total) && count !== +total))
        throw Error(group + '반 인원 합계를 확인하세요.');
    }
    if (!groups.size) throw Error('2행에 학년과 반이 있는 명렬표를 선택하세요.');
  } else {
    let cols;
    for (const row of rows) {
      const line = row.getAttribute('r');
      if (!cols) {
        const headers = nodes(row, 'c')
          .map((c) => c.getAttribute('r'))
          .filter((ref) => value(ref));
        if (!headers.length) continue;
        cols = ['학번', '이름'].map((label) => {
          const found = headers.filter((ref) => value(ref) === label);
          if (found.length !== 1) throw Error('첫 행에 학번과 이름을 한 번씩 넣어 주세요.');
          return found[0].replace(/\d+$/, '');
        });
        continue;
      }
      const pair = cols.map((c) => value(c + line));
      if (pair.some(Boolean)) result.push(pair);
    }
  }
  return result;
}
