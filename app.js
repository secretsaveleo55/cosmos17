/**
 * FinStat — 기업 재무정보 조회 시스템
 * app.js
 *
 * 금융위원회 공공데이터 API (GetFinaStatInfoService_V2)
 * Base: https://apis.data.go.kr/1160100/service/GetFinaStatInfoService_V2
 */

'use strict';

// ─── 상수 ────────────────────────────────────────────────────────────────────

const BASE_URL    = 'https://apis.data.go.kr/1160100/service/GetFinaStatInfoService_V2';
const SERVICE_KEY = 'f467a1ab96d02c1743452bccde9c0fbd8cb8b7d7fb35c9b48fdc7e6eb12b7670';

const API_CONFIG = {

  getSummFinaStat_V2: {
    label: '요약재무제표',
    desc:  '법인등록번호, 사업연도를 통해 재무제표구분, 매출금액, 영업이익, 총자산 등 핵심 재무지표를 조회합니다.',
    path:  '/getSummFinaStat_V2',
    extraParam: 'fnclDcd',
    columns: [
      { key: 'crno',           label: '법인등록번호' },
      { key: 'bizYear',        label: '사업연도' },
      { key: 'corpNm',         label: '회사명' },
      { key: 'fnclDcdNm',      label: '재무구분',      type: 'badge' },
      { key: 'thstrmSaleAmt',  label: '매출액(당기)',   type: 'num' },
      { key: 'frmtrmSaleAmt',  label: '매출액(전기)',   type: 'num' },
      { key: 'thstrmBzopPft',  label: '영업이익(당기)', type: 'num' },
      { key: 'frmtrmBzopPft',  label: '영업이익(전기)', type: 'num' },
      { key: 'thstrmNprofAmt', label: '당기순이익',     type: 'num' },
      { key: 'thstrmTastAmt',  label: '총자산(당기)',   type: 'num' },
      { key: 'frmtrmTastAmt',  label: '총자산(전기)',   type: 'num' },
    ],
  },

  getBs_V2: {
    label: '재무상태표',
    desc:  '법인등록번호, 사업연도를 통해 자산·부채·자본 계정과목별 당기·전기·전전기 금액을 조회합니다.',
    path:  '/getBs_V2',
    extraParam: 'acntId',
    columns: [
      { key: 'crno',              label: '법인등록번호' },
      { key: 'bizYear',           label: '사업연도' },
      { key: 'corpNm',            label: '회사명' },
      { key: 'fnclDcdNm',         label: '재무구분',       type: 'badge' },
      { key: 'acitNm',            label: '계정과목명' },
      { key: 'acntId',            label: '계정ID' },
      { key: 'thstrmAcitAmt',     label: '당기금액(원)',    type: 'num' },
      { key: 'frmtrmAcitAmt',     label: '전기금액(원)',    type: 'num' },
      { key: 'bfefrmtrmAcitAmt',  label: '전전기금액(원)', type: 'num' },
    ],
  },

  getIncoStat_V2: {
    label: '손익계산서',
    desc:  '법인등록번호, 사업연도를 통해 매출·비용·이익 계정과목별 당분기·당기·전기 금액을 조회합니다.',
    path:  '/getIncoStat_V2',
    extraParam: 'acntId',
    columns: [
      { key: 'crno',              label: '법인등록번호' },
      { key: 'bizYear',           label: '사업연도' },
      { key: 'corpNm',            label: '회사명' },
      { key: 'fnclDcdNm',         label: '재무구분',         type: 'badge' },
      { key: 'acitNm',            label: '계정과목명' },
      { key: 'acntId',            label: '계정ID' },
      { key: 'thstrmQrtAcitAmt',  label: '당분기금액(원)',   type: 'num' },
      { key: 'thstrmAcitAmt',     label: '당기금액(원)',     type: 'num' },
      { key: 'frmtrmQrtAcitAmt',  label: '전분기금액(원)',   type: 'num' },
      { key: 'frmtrmAcitAmt',     label: '전기금액(원)',     type: 'num' },
    ],
  },

};

// ─── 상태 ────────────────────────────────────────────────────────────────────

const state = {
  selectedApi: 'getSummFinaStat_V2',
  currentPage: 1,
  totalCount:  0,
  numOfRows:   20,
  lastData:    [],
};

// ─── 초기화 ──────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initApiTabs();
  updateDescBanner();
  updateExtraFields();
});

function initApiTabs() {
  const tabs = document.querySelectorAll('.api-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.selectedApi = tab.dataset.api;
      state.currentPage = 1;
      updateDescBanner();
      updateExtraFields();
      hideResult();
      clearStatus();
    });
  });
}

function updateDescBanner() {
  const cfg = API_CONFIG[state.selectedApi];
  const banner = document.getElementById('apiDescBanner');
  if (banner && cfg) {
    banner.innerHTML =
      `<span style="color:var(--accent)">${cfg.path}</span> &nbsp;—&nbsp; ${cfg.desc}`;
  }
}

function updateExtraFields() {
  const cfg = API_CONFIG[state.selectedApi];
  const fnclDcdField = document.getElementById('fnclDcdField');
  const acntIdField  = document.getElementById('acntIdField');

  if (cfg.extraParam === 'fnclDcd') {
    fnclDcdField.style.display = '';
    acntIdField.style.display  = 'none';
  } else if (cfg.extraParam === 'acntId') {
    fnclDcdField.style.display = 'none';
    acntIdField.style.display  = '';
  } else {
    fnclDcdField.style.display = 'none';
    acntIdField.style.display  = 'none';
  }
}

// ─── 히어로 검색 ─────────────────────────────────────────────────────────────

/**
 * 히어로 영역의 검색 버튼 클릭 시:
 * 입력값을 하단 폼에 넣고 스크롤 후 조회 실행
 */
function heroSearch() {
  const heroInput = document.getElementById('crnoHero');
  const val = heroInput ? heroInput.value.trim() : '';

  if (val) {
    const crnoField = document.getElementById('crno');
    if (crnoField) crnoField.value = val;
  }

  const searchSection = document.getElementById('search-section');
  if (searchSection) {
    searchSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 짧은 딜레이 후 조회 (스크롤 애니메이션 중 실행)
  setTimeout(() => {
    if (val) fetchData();
  }, 400);
}

// 히어로 입력창 Enter 키 지원
document.addEventListener('DOMContentLoaded', () => {
  const heroInput = document.getElementById('crnoHero');
  if (heroInput) {
    heroInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') heroSearch();
    });
  }
});

// ─── 조회 함수 ───────────────────────────────────────────────────────────────

async function fetchData(page = 1) {
  const crno    = getVal('crno');
  const bizYear = getVal('bizYear');

  if (!crno && !bizYear) {
    showError('법인등록번호 또는 사업연도 중 하나 이상을 입력해 주세요.');
    return;
  }
  if (crno && !/^\d{13}$/.test(crno)) {
    showError('법인등록번호는 13자리 숫자로 입력해 주세요. (예: 1101110006246)');
    return;
  }
  if (bizYear && !/^\d{4}$/.test(bizYear)) {
    showError('사업연도는 4자리 숫자로 입력해 주세요. (예: 2023)');
    return;
  }

  state.currentPage = page;
  state.numOfRows   = parseInt(getVal('numOfRows') || '20', 10);

  const cfg    = API_CONFIG[state.selectedApi];
  const params = buildParams(crno, bizYear, page, cfg);
  const url    = `${BASE_URL}${cfg.path}?${params.toString()}`;

  showLoading();

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const text = await res.text();
    const data = parseResponse(text);
    handleResponse(data);
  } catch (err) {
    showError(`조회 중 오류가 발생했습니다: ${err.message}`);
    console.error('[FinStat] API error:', err);
  }
}

function buildParams(crno, bizYear, page, cfg) {
  const p = new URLSearchParams();
  p.set('serviceKey',  SERVICE_KEY);
  p.set('pageNo',      String(page));
  p.set('numOfRows',   String(state.numOfRows));
  p.set('resultType',  'json');

  if (crno)    p.set('crno',    crno);
  if (bizYear) p.set('bizYear', bizYear);

  if (cfg.extraParam === 'fnclDcd') {
    const v = getVal('fnclDcd');
    if (v) p.set('fnclDcd', v);
  } else if (cfg.extraParam === 'acntId') {
    const v = getVal('acntId');
    if (v) p.set('acntId', v);
  }

  return p;
}

// ─── 응답 처리 ───────────────────────────────────────────────────────────────

function parseResponse(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
  }
  return parseXML(trimmed);
}

function handleResponse(data) {
  let items      = [];
  let totalCount = 0;

  try {
    const header = data?.response?.header;
    const body   = data?.response?.body;

    if (header?.resultCode && header.resultCode !== '00' && header.resultCode !== '000') {
      throw new Error(`API 오류 [${header.resultCode}] ${header.resultMsg || ''}`);
    }
    if (!body) throw new Error('응답 본문(response.body)이 없습니다.');

    totalCount       = parseInt(body.totalCount, 10) || 0;
    state.totalCount = totalCount;

    const raw = body?.items?.item;
    if (!raw)                items = [];
    else if (Array.isArray(raw)) items = raw;
    else                     items = [raw];

  } catch (err) {
    showError(err.message);
    return;
  }

  state.lastData = items;

  if (items.length === 0) { showEmpty(); return; }

  showSuccess(totalCount, items.length);
  renderTable(items);
  renderPagination(totalCount);
}

// ─── XML 폴백 파싱 ───────────────────────────────────────────────────────────

function parseXML(xmlText) {
  const doc        = new DOMParser().parseFromString(xmlText, 'text/xml');
  const resultCode = doc.querySelector('resultCode')?.textContent || '00';
  const resultMsg  = doc.querySelector('resultMsg')?.textContent  || '';
  const totalCount = doc.querySelector('totalCount')?.textContent || '0';
  const itemNodes  = doc.querySelectorAll('item');

  const items = Array.from(itemNodes).map(node => {
    const obj = {};
    Array.from(node.children).forEach(c => { obj[c.tagName] = c.textContent; });
    return obj;
  });

  return {
    response: {
      header: { resultCode, resultMsg },
      body:   { totalCount, items: { item: items } },
    },
  };
}

// ─── 테이블 렌더링 ───────────────────────────────────────────────────────────

function renderTable(items) {
  const columns = API_CONFIG[state.selectedApi].columns;
  const table   = document.createElement('table');

  const thead = document.createElement('thead');
  const hRow  = document.createElement('tr');
  columns.forEach(col => {
    const th = document.createElement('th');
    th.textContent = col.label;
    hRow.appendChild(th);
  });
  thead.appendChild(hRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  items.forEach(item => {
    const tr = document.createElement('tr');
    columns.forEach(col => {
      const td  = document.createElement('td');
      const raw = item[col.key] ?? '-';

      if (col.type === 'num') {
        td.classList.add('num');
        const num = parseFloat(String(raw).replace(/,/g, ''));
        if (!isNaN(num) && raw !== '-') {
          td.textContent = formatNum(num);
          if (num > 0) td.classList.add('positive');
          else if (num < 0) td.classList.add('negative');
        } else {
          td.textContent = raw;
        }
      } else if (col.type === 'badge') {
        const span = document.createElement('span');
        span.className   = 'badge';
        span.textContent = raw;
        td.appendChild(span);
      } else {
        td.textContent = raw;
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  const wrap = document.getElementById('tableWrap');
  wrap.innerHTML = '';
  wrap.appendChild(table);
  document.getElementById('resultArea').style.display = 'block';
}

// ─── 페이지네이션 ────────────────────────────────────────────────────────────

function renderPagination(total) {
  const totalPages = Math.ceil(total / state.numOfRows);
  const cur        = state.currentPage;
  const el         = document.getElementById('pagination');
  el.innerHTML     = '';

  if (totalPages <= 1) return;

  const range = 5;
  let start   = Math.max(1, cur - Math.floor(range / 2));
  let end     = Math.min(totalPages, start + range - 1);
  if (end - start < range - 1) start = Math.max(1, end - range + 1);

  el.appendChild(mkPageBtn('‹', cur - 1, cur === 1));
  if (start > 1) {
    el.appendChild(mkPageBtn('1', 1));
    if (start > 2) el.appendChild(mkEllipsis());
  }
  for (let p = start; p <= end; p++) el.appendChild(mkPageBtn(String(p), p, false, p === cur));
  if (end < totalPages) {
    if (end < totalPages - 1) el.appendChild(mkEllipsis());
    el.appendChild(mkPageBtn(String(totalPages), totalPages));
  }
  el.appendChild(mkPageBtn('›', cur + 1, cur === totalPages));
}

function mkPageBtn(label, page, disabled = false, active = false) {
  const btn = document.createElement('button');
  btn.className   = 'page-btn' + (active ? ' active' : '');
  btn.textContent = label;
  btn.disabled    = disabled;
  if (!disabled && !active) btn.addEventListener('click', () => fetchData(page));
  return btn;
}

function mkEllipsis() {
  const s = document.createElement('span');
  s.className   = 'page-btn';
  s.textContent = '…';
  s.style.cssText = 'cursor:default;pointer-events:none;';
  return s;
}

// ─── 상태 UI ─────────────────────────────────────────────────────────────────

function showLoading() {
  setStatus('loading', '<span class="spinner"></span> 데이터를 불러오는 중입니다...');
  setSearchBtn(true);
  hideResult();
}

function showSuccess(total, fetched) {
  const cfg = API_CONFIG[state.selectedApi];
  setStatus('success',
    `✓ 조회 완료 &nbsp;|&nbsp; [${cfg.label}] 전체 <strong>${total.toLocaleString()}</strong>건 중 <strong>${fetched}</strong>건 표시`
  );
  document.getElementById('resultMeta').innerHTML =
    `<strong>[${cfg.label}]</strong> &nbsp; 전체 <strong>${total.toLocaleString()}</strong>건 &nbsp;·&nbsp; ` +
    `페이지 <strong>${state.currentPage}</strong>/${Math.ceil(total / state.numOfRows)}`;
  setSearchBtn(false);
}

function showError(msg) {
  setStatus('error', `✕ ${escHtml(msg)}`);
  setSearchBtn(false);
  hideResult();
}

function showEmpty() {
  setStatus('success', '조회 결과가 없습니다. 법인등록번호 또는 사업연도를 확인해 주세요.');
  document.getElementById('tableWrap').innerHTML =
    '<div class="empty-state"><div class="empty-icon">◻</div>조회된 데이터가 없습니다.</div>';
  document.getElementById('pagination').innerHTML = '';
  document.getElementById('resultMeta').innerHTML = '';
  document.getElementById('resultArea').style.display = 'block';
  setSearchBtn(false);
}

function setStatus(type, html) {
  const bar = document.getElementById('statusBar');
  bar.className   = `status-bar ${type}`;
  bar.innerHTML   = html;
  bar.style.display = 'block';
}

function clearStatus() {
  document.getElementById('statusBar').style.display = 'none';
}

function hideResult() {
  document.getElementById('resultArea').style.display = 'none';
}

function setSearchBtn(disabled) {
  document.getElementById('searchBtn').disabled = disabled;
}

// ─── 초기화 ──────────────────────────────────────────────────────────────────

function resetForm() {
  ['crno','bizYear','acntId'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('fnclDcd').value   = '';
  document.getElementById('numOfRows').value = '20';
  clearStatus();
  hideResult();
  Object.assign(state, { currentPage: 1, totalCount: 0, lastData: [] });
}

// ─── 다운로드 ────────────────────────────────────────────────────────────────

function downloadJSON() {
  if (!state.lastData.length) return;
  const blob = new Blob(
    [JSON.stringify(state.lastData, null, 2)],
    { type: 'application/json;charset=utf-8;' }
  );
  triggerDL(blob, `finstat_${state.selectedApi}_p${state.currentPage}.json`);
}

function downloadCSV() {
  if (!state.lastData.length) return;
  const cols   = API_CONFIG[state.selectedApi].columns;
  const header = cols.map(c => `"${c.label}"`).join(',');
  const rows   = state.lastData.map(item =>
    cols.map(col => `"${String(item[col.key] ?? '').replace(/"/g, '""')}"`).join(',')
  );
  const csv  = '\uFEFF' + [header, ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDL(blob, `finstat_${state.selectedApi}_p${state.currentPage}.csv`);
}

function triggerDL(blob, name) {
  const a  = document.createElement('a');
  a.href   = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

// ─── 유틸리티 ────────────────────────────────────────────────────────────────

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function formatNum(n) {
  if (isNaN(n)) return '-';
  return n.toLocaleString('ko-KR');
}

function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
