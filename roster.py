"""Read only student number/name cells from a bounded, single-sheet Excel file."""
from io import BytesIO
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import re, unicodedata

class Invalid(Exception):
    pass

def clean(value):
    return unicodedata.normalize('NFC',value.strip())

def parse(data,grade=None):
    try:
        with ZipFile(BytesIO(data)) as book:
            return _rows(book,grade)
    except Invalid:
        raise
    except Exception:
        raise Invalid('엑셀 파일을 읽을 수 없어요. 암호가 없는 .xlsx 양식으로 저장해 주세요.') from None

def _rows(book,grade):
    names=book.namelist()
    if len(names)>120 or len(names)!=len(set(names)) or sum(f.file_size for f in book.infolist())>8*1024**2:
        raise Invalid('파일이 너무 커요. 명단만 새 양식에 붙여 넣어 주세요.')
    def xml(path):
        data=book.read(path).decode('utf-8-sig')
        if '<!' in data or '\x00' in data: raise Invalid('일반 .xlsx 파일만 사용할 수 있어요.')
        return ET.fromstring(data)
    sheets=xml('xl/workbook.xml').findall('./{*}sheets/{*}sheet')
    if len(sheets)!=1: raise Invalid('시트 한 장에 전체 명단을 넣어 주세요.')
    rel=next(v for k,v in sheets[0].attrib.items() if k.endswith('}id'))
    target=next(t.get('Target') for t in xml('xl/_rels/workbook.xml.rels') if t.get('Id')==rel)
    sheet=xml(target[1:] if target.startswith('/') else 'xl/'+target)
    def text(node):
        return ''.join(t.text or '' for t in node.iterfind('.//{*}t'))
    strings=[text(n) for n in xml('xl/sharedStrings.xml').findall('{*}si')] if 'xl/sharedStrings.xml' in names else []
    if grade:
        return _matrix(sheet,strings,text,grade)
    formats=[]
    if 'xl/styles.xml' in names:
        styles=xml('xl/styles.xml')
        custom={n.get('numFmtId'):n.get('formatCode','') for n in styles.findall('./{*}numFmts/{*}numFmt')}
        formats=[custom.get(n.get('numFmtId'),'') for n in styles.findall('./{*}cellXfs/{*}xf')]
    rows=[]; ids=set(); errors=[]; header=None
    for row in sheet.findall('./{*}sheetData/{*}row'):
        num=int(row.get('r'))
        cells={}
        for cell in row.findall('{*}c'):
            col=re.fullmatch('([A-Z]+)[0-9]+',cell.get('r'))[1]
            if header and col not in header:continue
            if cell.find('{*}f') is not None:raise Invalid(f'{num}행에 수식이 있어요. 값만 붙여 넣어 주세요.')
            kind=cell.get('t','n')
            raw=cell.findtext('{*}v','')
            if kind=='inlineStr':raw=text(cell)
            elif kind=='s':raw=strings[int(raw)]
            elif kind=='n' and raw:
                if re.fullmatch(r'[0-9]+\.0+',raw):raw=raw.split('.')[0]
                fmt=formats[int(cell.get('s','0'))] if formats else ''
                if re.fullmatch('0{2,15}',fmt):raw=raw.zfill(len(fmt))
                if header and col==header[1]:raise Invalid(f'{num}행 이름 칸을 확인해 주세요.')
            elif kind not in ('n','str'):raise Invalid(f'{num}행에 잘못된 값이 있어요.')
            if clean(raw):cells[col]=clean(raw)
        if not cells:continue
        if not header:
            if list(cells.values()).count('학번')!=1 or list(cells.values()).count('이름')!=1:
                raise Invalid('첫 행에 학번과 이름을 열 제목으로 한 번씩 넣어 주세요.')
            header=[next(k for k,v in cells.items() if v==label) for label in ('학번','이름')]
            continue
        number,name=(cells.get(col,'') for col in header)
        if not re.fullmatch('[0-9]{1,15}',number):errors.append(f'{num}행 학번 누락 또는 형식 오류')
        elif number in ids:errors.append(f'{num}행 학번 중복')
        elif not 1<=len(name)<=30 or not name.isprintable() or not any(c.isalpha() for c in name):
            errors.append(f'{num}행 이름 누락 또는 형식 오류')
        else:ids.add(number);rows.append((number,name))
    if errors:raise Invalid(' · '.join(errors[:6])+(' 등 총 %d건'%len(errors) if len(errors)>6 else ''))
    if not 1<=len(rows)<=500:raise Invalid('학생을 1~500명 입력해 주세요.')
    return rows

def _matrix(sheet,strings,text,grade):
    """Grade in row 2, roll number in B, students from row 5. Never import notes or totals."""
    if grade not in ('1','2','3'):raise Invalid('학년을 확인하세요.')
    cells={}
    for row in sheet.findall('./{*}sheetData/{*}row'):
        for cell in row.findall('{*}c'):
            col,line=re.fullmatch('([A-Z]+)([0-9]+)',cell.get('r')).groups()
            cells.setdefault(int(line),{})[col]=cell
    def value(line,col):
        cell=cells.get(line,{}).get(col)
        if cell is None:return ''
        if cell.find('{*}f') is not None:raise Invalid(f'{line}행에 수식이 있어요. 값만 붙여 넣어 주세요.')
        kind=cell.get('t','n')
        raw=cell.findtext('{*}v','')
        if kind=='s':raw=strings[int(raw)]
        if kind=='inlineStr':raw=text(cell)
        return clean(raw)
    groups={}
    for col in cells.get(2,{}):
        m=re.fullmatch(grade+r'학년([0-9]{1,2})반',value(2,col).replace(' ',''))
        if not m:continue
        group=int(m[1])
        if not group or group in groups:raise Invalid('반 번호가 잘못되었거나 중복됩니다.')
        groups[group]=col
    if not groups:raise Invalid('2행에서 해당 학년의 반을 찾을 수 없어요. 명렬표 형식을 확인하세요.')
    rows=[]
    for group,col in sorted(groups.items()):
        count=0
        for line in range(5,104):
            n=value(line,'B')
            if not n.isdecimal():break
            if int(n)!=line-4:raise Invalid(f'{line}행 번호를 확인하세요.')
            name=value(line,col)
            if not name:continue
            if not name.isprintable() or len(name)>30 or not any(x.isalpha() for x in name):
                raise Invalid(f'{group}반 {n}번 이름을 확인하세요.')
            rows.append((f'{grade}{group:02}{int(n):02}',name))
            count+=1
        if not count:raise Invalid(f'{group}반에 이름이 없습니다.')
        total=cells.get(line,{}).get(col)
        raw=total.findtext('{*}v','') if total is not None else ''
        if raw.isdecimal() and total.get('t','n')=='n' and int(raw)!=count:
            raise Invalid(f'{group}반 인원 합계를 확인하세요.')
    if len(rows)>500:raise Invalid('최대 500명까지 등록할 수 있어요.')
    return rows
