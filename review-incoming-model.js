export function incomingRecords(snapshot){
 if(snapshot?.schemaVersion!==1||snapshot.termSession!=='2027'||snapshot.checkedOn!=='2026-11-30'||!Array.isArray(snapshot.records)||snapshot.records.length!==104)throw Error('Unverified incoming snapshot');
 const seen=new Set();let pending=0,continuing=0;
 for(const r of snapshot.records){
  if(!['H','S'].includes(r.chamber)||!Number.isInteger(r.district)||r.district<1||r.district>(r.chamber==='H'?75:29)||r.seatKey!==`2027/${r.chamber}/${String(r.district).padStart(2,'0')}`||seen.has(r.seatKey))throw Error('Invalid district');seen.add(r.seatKey);
  if(r.personId!==null||r.caucus!==null)throw Error('Unsupported identity association');
  const url=new URL(r.evidenceUrl);if(url.protocol!=='https:'||!['vote.utah.gov','le.utah.gov'].includes(url.hostname)||url.username||url.password||!/^#page=\d+$/.test(url.hash))throw Error('Invalid evidence link');
  if(r.verification==='pending-county'){if(r.seatKey!=='2027/H/71'||r.name!==null||r.party!==null)throw Error('Unverified member exposed');pending++}
  else if(r.verification!=='verified-outcome'||typeof r.sortName!=='string'||!r.sortName.trim()||typeof r.name!=='string'||!r.name.trim()||!['Republican','Democratic','Unaffiliated'].includes(r.party))throw Error('Invalid outcome');
  if(typeof r.continuing!=='boolean'||r.termStart!==(r.continuing?'2025-01-01':'2027-01-01')||r.termEnd!==(r.continuing||r.chamber==='H'?'2028-12-31':'2030-12-31')||r.affiliationYear!==(r.continuing?2024:2026)||r.continuing&&r.chamber!=='S')throw Error('Invalid term');if(r.continuing)continuing++;
 }
 if(pending!==1||continuing!==14)throw Error('Incomplete coverage');return snapshot.records;
}
export function termLabel(r,today=new Date().toISOString().slice(0,10)){
 if(r.verification==='pending-county')return 'County certification verification pending';
 if(r.continuing)return 'Continuing Senate term: Jan 1, 2025 – Dec 31, 2028';
 return (today<'2027-01-01'?'Legislator-elect for 2027 term':'Elected 2027 term; service confirmation not included')+` · Jan 1, 2027 – Dec 31, ${r.chamber==='H'?'2028':'2030'}`;
}
export function selectIncoming(rows,{query='',chamber='',sort='district'}={}){
 const q=query.trim().toLocaleLowerCase();return rows.filter(r=>(!chamber||r.chamber===chamber)&&(!q||`${r.name||'Verification pending'} ${r.chamber==='H'?'House':'Senate'} ${r.district} ${r.party||''}`.toLocaleLowerCase().includes(q))).sort((a,b)=>sort==='name'?(a.sortName||'ZZZZ').localeCompare(b.sortName||'ZZZZ')||a.seatKey.localeCompare(b.seatKey):a.chamber.localeCompare(b.chamber)||a.district-b.district);
}
