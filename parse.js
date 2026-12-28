// 메모를 규칙으로 나눈다. 네트워크를 쓰지 않는다.
const parseNote = (() => {
  const W = '일월화수목금토', pad = n => String(n).padStart(2, '0')
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
  const mk = (y, m, d) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? x : null }
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
  const NUM = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 }

  function date(s, now) {
    const t = plus(now, 0); let m
    if (m = s.match(/(20\d\d)\s*(?:년|[-./])\s*(\d{1,2})\s*(?:월|[-./])\s*(\d{1,2})/)) return mk(+m[1], +m[2], +m[3])
    const near = (mo, d) => { const a = mk(t.getFullYear(), mo, d); return a && a >= t ? a : mk(t.getFullYear() + 1, mo, d) }
    if (m = s.match(/(내년|올해)?\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/)) return m[1] ? mk(t.getFullYear() + (m[1] === '내년' ? 1 : 0), +m[2], +m[3]) : near(+m[2], +m[3])
    if (m = s.match(/(?:^|[^\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/)) return near(+m[1], +m[2])
    if (m = s.match(/(\d{1,3})\s*일\s*(?:뒤|후)/)) return plus(t, +m[1])
    if (m = s.match(/(\d{1,2}|한|두|세|네)\s*주(?:일)?\s*(?:뒤|후)/)) return plus(t, 7 * (NUM[m[1]] || +m[1]))
    if (m = s.match(/(이번|다음|담)\s*달\s*(?:(\d{1,2})\s*일|말일?)/)) { const y = t.getFullYear(), k = t.getMonth() + (m[1] === '이번' ? 0 : 1); if (!m[2]) return new Date(y, k + 1, 0); const f = new Date(y, k, 1); return mk(f.getFullYear(), f.getMonth() + 1, +m[2]) }
    if (m = s.match(/(이번|다다음|다음|담)\s*주\s*([일월화수목금토])(?:요일)?/)) { const mon = plus(t, -((t.getDay() + 6) % 7)), i = (W.indexOf(m[2]) + 6) % 7; return plus(mon, i + ({ 이번: 0, 다다음: 14 }[m[1]] ?? 7)) }
    if (m = s.match(/([일월화수목금토])요일/)) return plus(t, (W.indexOf(m[1]) - t.getDay() + 7) % 7)
    if (/글피/.test(s)) return plus(t, 3)
    if (/모레/.test(s)) return plus(t, 2)
    if (/내일/.test(s)) return plus(t, 1)
    if (/오늘/.test(s)) return t
    if (m = s.match(/(?:^|[^\d월])\s*(\d{1,2})\s*일(?!\s*(?:동안|간|정도|이내|전))/)) { const a = mk(t.getFullYear(), t.getMonth() + 1, +m[1]); if (a && a >= t) return a; const f = new Date(t.getFullYear(), t.getMonth() + 1, 1); return mk(f.getFullYear(), f.getMonth() + 1, +m[1]) }
    return null
  }
  function time(s) {
    let m, h, n = 0, ap = ''
    if (m = s.match(/(오전|오후|아침|낮|저녁|밤)?\s*(\d{1,2}):(\d\d)/)) { ap = m[1] || ''; h = +m[2]; n = +m[3] }
    else if (m = s.match(/(오전|오후|아침|낮|저녁|밤)?\s*(\d{1,2}|열한|열두|열|한|두|세|네|다섯|여섯|일곱|여덟|아홉)\s*시(?!간|세)\s*(반|\d{1,2}\s*분)?/)) { ap = m[1] || ''; h = NUM[m[2]] || +m[2]; n = m[3] === '반' ? 30 : parseInt(m[3]) || 0 }
    else return ''
    if (/오전|아침/.test(ap)) { if (h === 12) h = 0 } else if (h < 12 && (ap ? !(ap === '낮' && h > 9) : h >= 1 && h <= 7)) h += 12
    return h < 24 && n < 60 ? pad(h) + ':' + pad(n) : ''
  }
  const AMT = '\\d[\\d,.]*\\s*(?:억|천만|백만|천|백|만)(?:\\s*\\d[\\d,.]*\\s*(?:천만|백만|천|백|만))*(?:\\s*원)?'
  const MONEY = new RegExp(`(?:(?:매매|전세|월세|반전세|보증금)\\s*(?:가|금)?\\s*)?${AMT}(?:\\s*(?:에|/)\\s*(?:월세?\\s*)?\\d[\\d,]*\\s*(?:만\\s*원?)?(?![\\d시월일호동]))?|(?:월세|보증금)\\s*\\d[\\d,]*\\s*(?:에|/)\\s*(?:월세?\\s*)?\\d[\\d,]*(?:\\s*만\\s*원?)?`)
  const PHONE = /01[016789][-\s]?\d{3,4}[-\s]?\d{4}|0\d{1,2}-\d{3,4}-\d{4}/
  const NAMES = '아파트|빌라|오피스텔|빌딩|타워|맨션|연립|주택|상가|래미안|자이|푸르지오|힐스테이트|더샵|롯데캐슬|e편한세상|아이파크|SK뷰|캐슬'
  const PLACE = new RegExp(`[가-힣A-Za-z0-9]*(?:${NAMES})(?:\\s*\\d+(?:단지|차))?(?:\\s*\\d+동)?(?:\\s*\\d+호)?|[가-힣]{1,6}\\d*(?:동|로|길)\\s*\\d+(?:-\\d+)?(?:\\s*\\d+호)?|\\d+동\\s*\\d+호|\\d+호`)
  const ROLE = /(집주인|임대인|임차인|세입자|매도인|매수인|매도자|매수자)(?:\s*[가-힣]{2,4}(?:씨|님))?/
  const STOP = /^(오늘|내일|모레|글피|그|이|저|새|신규|우리|다른|기존|요일|[일월화수목금토]요일|다음|이번|오전|오후|또)$/
  function who(s) {
    let m = s.match(ROLE); if (m) return m[0].trim()
    for (m of s.matchAll(/(^|[\s,])([가-힣]{1,4})\s?(고객|손님|사장|사모|선생|대표|씨|님)(님)?/g)) if (!STOP.test(m[2])) return /고객|손님/.test(m[3]) ? m[2] : (m[2] + ' ' + m[3] + (m[4] || '')).replace(/ (씨|님)/, '$1')
    return ''
  }
  const PERSONAL = /^개인|병원|치과|한의원|검진|약국|학원|학교|유치원|어린이집|학부모|상담 예약|생일|제사|결혼식|돌잔치|장례|가족|아이 |애들|친정|시댁|남편|모임|회식|동창|미용실|네일|마사지|운동|요가|필라테스|헬스|여행|휴가|장보기|마트|은행|보험|자동차|세차|택배/
  const WORK = /고객|손님|매물|전세|월세|매매|잔금|계약|임장|집 ?보|보여|매도|매수|임대|임차|세입자|집주인|아파트|빌라|오피스텔|상가|\d+호/
  function kind(s) {
    if (PERSONAL.test(s) && !WORK.test(s)) return 'personal'
    if (/중도금/.test(s)) return 'call'
    if (/잔금/.test(s)) return 'balance'
    if (/계약(?!금|서|자|기간|조건|만료|갱신)/.test(s)) return 'contract'
    if (/보여|보러|방문|임장|미팅|약속|만나/.test(s)) return 'visit'
    if (/전화|연락|통화|문자|회신|답장|카톡/.test(s)) return 'call'
    if (/찾|구함|구해|구하|원함|원하|원해|희망/.test(s)) return 'request'
    if (/매물|내놓|내놨|나왔|나옴|접수/.test(s)) return 'listing'
    return ''
  }
  // "1월 7일 계약 2월 6일 잔금"처럼 날짜가 앞에 오면 낱말 뒤에서, 아니면 낱말 앞에서 나눈다
  const KEYS = /(?:중도금|잔금|계약(?!금|서|자|기간|조건|만료|갱신))[가-힣]*/g
  function keyed(s, now) {
    const ks = [...s.matchAll(KEYS)]
    if (!ks.length) return [s]
    const before = !!date(s.slice(0, ks[0].index), now), out = []
    let from = 0
    for (const k of ks) { const at = before ? k.index + k[0].length : k.index; if (at > from) out.push(s.slice(from, at)); from = at }
    out.push(s.slice(from))
    return out
  }
  return (text, now = new Date()) => {
    const out = []
    for (const block of text.split(/\n+|(?:^|\s)그리고\s/)) {
      const parts = block.replace(PHONE, m => m.replace(/\s/g, '-'))
        .split(/(?<=[^\d])[.!?](?:\s|$)|(?<!\d),|,(?!\d{3})|(?<=하고|했고|이고|있고|되고|찾고)\s/)
        .flatMap(x => keyed(x || '', now)).map(x => x.trim()).filter(Boolean)
      const first = out.length
      let ctx = { who: '', place: '' }, lead = '', cur = null
      const close = () => { if (cur) out.push(cur); cur = null }
      for (const p of parts) {
        const d = date(p, now), t = time(p), money = (p.match(MONEY) || [''])[0].trim(), place = (p.match(PLACE) || [''])[0].trim(), w = who(p), ph = (p.match(PHONE) || [''])[0]
        let k = kind(p)
        if (!k && cur?.type === 'personal' && !WORK.test(p) && !money) k = ''
        if (!k && money) k = place && !w ? 'listing' : cur && !cur.money && cur.type !== 'visit' && cur.type !== 'call' ? '' : 'request'
        if (!k && d && t) k = 'visit'
        if (k && !(cur && cur.type === k && !((d && cur.date) || (money && cur.money) || (place && cur.place && place !== cur.place)))) {
          close(); cur = { type: k, who: '', phone: '', place: '', money: '', date: '', time: '', memo: lead }
          lead = ''
        }
        if (w) ctx.who = w
        if (place) ctx.place = place
        if (!cur) { lead = lead ? lead + ', ' + p : p; if (ph) ctx.phone = ph; continue }
        cur.who ||= w || (/listing|personal/.test(cur.type) ? '' : ctx.who); cur.place ||= place || (/request|personal/.test(cur.type) ? '' : ctx.place)
        cur.phone ||= ph || (cur.type === 'personal' ? '' : ctx.phone) || ''; cur.money ||= money; cur.date ||= d ? iso(d) : ''; cur.time ||= t
        cur.memo = cur.memo ? cur.memo + ', ' + p : p
      }
      close()
      const deals = out.slice(first).filter(x => /contract|balance/.test(x.type)), at = deals.find(x => x.place)
      if (at) for (const x of deals) x.place ||= at.place
      if (lead) out.push({ type: 'request', who: ctx.who, phone: ctx.phone || '', place: ctx.place, money: '', date: '', time: '', memo: lead })
    }
    return out.slice(0, 30)
  }
})()
if (typeof module !== 'undefined') module.exports = parseNote
