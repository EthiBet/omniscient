/* js/core.js — answer checking + problem builders shared by every data file */
const sig=(x,n=4)=>+(+x).toPrecision(n), K=c=>c+273.15;
const near=(a,b,t=.02)=>Math.abs(a-b)<=Math.max(Math.abs(b)*t,1e-9);
/* Evaluate what a student types: 5π/6, √3/2, 2sqrt(3), 1/2, 3.2 mL ... (returns null if not a number) */
function ev(s){if(s==null)return null;s=String(s).toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/π|pi/g,'(P)').replace(/√/g,'sqrt').replace(/°/g,'').replace(/,(?=\d{3})/g,'');
s=s.replace(/(radians|degrees|deg|rad|atm|mmhg|kpa|ml|cm\^?3|ft\^?3|moles|mol|cm|ft|km|lb|mph|[kcglmnsv])+$/,'');
s=s.replace(/(?<=[\d)])(?!sqrt)[a-df-z][a-z\/³²⁻^\d.·*-]*$/,'');
s=s.replace(/sqrt(\d+(\.\d+)?)/g,'sqrt($1)').replace(/(\d|\))(?=\(|sqrt)/g,'$1*').replace(/\(P\)/g,'(3.141592653589793)').replace(/sqrt/g,'Math.sqrt').replace(/\^/g,'**');
if(!s||!/^[\d+\-*/().eMathsqrt]*$/.test(s))return null;try{const v=Function('"use strict";return('+s+')')();return typeof v=='number'&&isFinite(v)?v:null}catch(e){return null}}
const nz=(s,cs)=>{s=String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/\s+/g,'').replace(/[−–]/g,'-');return cs?s:s.replace(/[()\-_,]/g,'').toLowerCase()};
/* builders: nq = numeric answer, tq = text answer (accepted list), sq = list of solutions */
const hs=(o,a)=>[o.h1||'Identify what is given and what is asked.',o.h2||'Write the rule or formula, then substitute carefully.',`Answer: ${a}`];
const nq=(q,num,o={})=>{const a=o.ans||(o.unit?`${sig(num)} ${o.unit}`:`${sig(num)}`);return{q,txt:1,num,tol:o.tol==null?.02:o.tol,ans:a,wrong:o.w||[],sol:o.sol||'',tag:o.tag,ref:o.ref,pt:o.pt,h:hs(o,a)}};
const tq=(q,acc,o={})=>({q,txt:1,acc,ans:acc[0],cs:o.cs,wtxt:o.w,sol:o.sol||'',tag:o.tag,ref:o.ref,pt:o.pt,h:hs(o,acc[0])});
const sq=(q,set,o={})=>{const a=o.ans||set.map(x=>sig(x)).join(', ');return{q,txt:1,set,ans:a,sol:o.sol||'',tag:o.tag,h:hs(o,a)}};
/* chemical formula parser: "Ba(CH3COO)2" -> {Ba:1,C:2,H:6,O:4} */
function pf(f){const st=[{}];let i=0;const dg=()=>{let n='';while(/\d/.test(f[i]||''))n+=f[i++];return+n||1};
while(i<f.length){const c=f[i];if(c=='('){st.push({});i++}else if(c==')'){i++;const m=dg(),t=st.pop();for(const e in t)st[st.length-1][e]=(st[st.length-1][e]||0)+t[e]*m}else{let e=c;i++;while(/[a-z]/.test(f[i]||''))e+=f[i++];const n=dg();st[st.length-1][e]=(st[st.length-1][e]||0)+n}}return st[0]}
function balance(l,r){const A=l.concat(r).map(pf),n=A.length,els=[...new Set(A.flatMap(a=>Object.keys(a)))];let best=null,bs=1e9;const c=Array(n);
(function go(i,s){if(s>=bs)return;if(i==n){if(els.every(e=>A.reduce((t,a,j)=>t+(j<l.length?1:-1)*c[j]*(a[e]||0),0)==0)){best=c.slice();bs=s}return}for(let k=1;k<=30&&s+k<bs;k++){c[i]=k;go(i+1,s+k)}})(0,0);return best}
const eqq=(l,r,type,o={})=>{const best=balance(l,r);return{q:`Balance the equation. Enter the coefficients in order, separated by commas: ${l.map(ub).join(' + ')} → ${r.map(ub).join(' + ')}`,txt:1,bal:{l,r,best},ans:best.join(', '),tag:'balancing',type,sol:`Type: ${type}. Coefficients ${best.join(', ')} (count atoms of each element on both sides).`,h:['Count each element on both sides; treat a polyatomic ion in parentheses as a unit.','Change coefficients only — never subscripts. Balance the element that appears in the fewest species last.',`Answer: ${best.join(', ')}`]}};
/* one grader for every typed question */
function grade(q,v){v=String(v).trim();let ok=0,m='';
if(q.num!=null){const x=ev(v);ok=x!=null&&near(x,q.num,q.tol);if(!ok){const w=(q.wrong||[]).find(w=>x!=null&&near(x,w[0],Math.max(q.tol,.005)));m=w?w[1]:x==null?'Enter a number (you may type π or √).':'Not quite — recheck the formula, the rounding, and the units (Kelvin for gas laws; radians vs degrees for trig).'}}
else if(q.set){const xs=v.split(/[,;]| and /).map(s=>ev(s.trim())).filter(x=>x!=null).sort((a,b)=>a-b),ys=[...q.set].sort((a,b)=>a-b);ok=xs.length==ys.length&&ys.every((y,i)=>Math.abs(xs[i]-y)<.01);if(!ok)m=xs.length!=ys.length?`This interval has ${ys.length} solution(s); you gave ${xs.length}. Check every quadrant where the function has that sign.`:'At least one solution is off — recheck the reference angle and the quadrant.'}
else if(q.bal){const c=v.split(/[\s,]+/).filter(Boolean).map(Number),n=q.bal.l.length+q.bal.r.length;if(c.length!=n||c.some(x=>!(x>0)))m=`Enter ${n} positive whole-number coefficients separated by commas.`;else if(c.join()==q.bal.best.join())ok=1;else{const A=q.bal.l.concat(q.bal.r).map(pf),els=[...new Set(A.flatMap(a=>Object.keys(a)))],bad=els.filter(e=>A.reduce((t,a,j)=>t+(j<q.bal.l.length?1:-1)*c[j]*(a[e]||0),0)!=0);m=bad.length?`Not balanced: ${bad.join(', ')} ${bad.length>1?'are':'is'} different on the two sides. Only change coefficients, never subscripts.`:'Balanced, but not the smallest whole-number set — divide by the common factor.'}}
else if(q.acc){const n=nz(v,q.cs);ok=q.acc.map(a=>nz(a,q.cs)).includes(n);if(!ok)m=(q.wtxt&&q.wtxt(n))||'Not quite — check spelling, charges, subscripts and capitalization.'}
else{ok=q.cs?v==q.ans:v.toLowerCase()==q.ans.toLowerCase();if(!ok){if(q.cs&&v.toLowerCase()==q.ans.toLowerCase())m='Capitalization matters: symbols are one capital plus an optional lowercase letter (Co = cobalt, CO = carbon monoxide).';else if(NM[v]&&q.cs)m=`"${v}" is the symbol for ${NM[v]}, a different element.`;else if(!q.cs&&SYM.includes(v))m='You wrote a symbol — this one asks for the full name.';else m='Not quite. Some symbols come from Latin names (Fe, Cu, Ag, Au, Hg, Pb, Na, K, Sn).'}}
return{ok:!!ok,m}}
