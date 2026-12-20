'use strict';
// Разработчик 1: состояние, проверки, применение решений, сохранение.
window.Game=(()=>{
const C=window.Content,KEY='it-start-v02';
const screens=['welcome','intro','desktop','q01','database','q02','q03','q04','interface','q05','q06','q07','programming','q08','q09','q10','release','results'];
const fresh=()=>({version:2,screen:'welcome',answers:{},drafts:{},interest:null});
let s=fresh(),available=true;
const clone=x=>JSON.parse(JSON.stringify(x));
function correct(q,a){if(!Array.isArray(q.correct))return a===q.correct;if(!Array.isArray(a)||a.length!==q.correct.length)return false;if(['q02','q05'].includes(q.id))return q.correct.every(x=>a.includes(x));return q.correct.every((x,i)=>a[i]===x);}
function valid(q,a){switch(q.id){case'q01':return ['files','browser','editor'].includes(a);case'q02':case'q05':case'q08':return Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(x=>Number.isInteger(x)&&x>=0&&x<(q.id==='q02'?5:q.id==='q05'?6:3));case'q03':return Array.isArray(a)&&a.length===2&&['Все дни',...C.days].includes(a[0])&&['Все предметы',...C.lessons.map(l=>l.subject)].includes(a[1]);case'q04':return Number.isInteger(a)&&a>=1&&a<=6;case'q06':return Array.isArray(a)&&a.length===2&&['Найти кабинет','Подробнее','Кнопка №1'].includes(a[0])&&['room','home','subject'].includes(a[1]);case'q07':return [0,1,2].includes(a);case'q09':case'q10':return Array.isArray(a)&&a.length===2&&a.every(x=>['empty','schedule'].includes(x));default:return false;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));available=true;}catch{available=false;}}
function notify(){window.dispatchEvent(new Event('gamechange'));}
function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(!p||p.version!==2||!screens.includes(p.screen)||!p.answers||!p.drafts)return null;for(const q of C.questions){const a=p.answers[q.id];if(screens.indexOf(q.id)<screens.indexOf(p.screen)&&(!a||!a.fixed))return null;if(a&&(!valid(q,a.first)||!valid(q,a.final)||a.fixed!==correct(q,a.final)))return null;}return p;}catch{available=false;return null;}}
function start(){s=fresh();s.screen='intro';save();notify();}
function resume(p){s=clone(p);notify();}
function draft(id,value){if(s.screen!==id||s.answers[id]?.fixed)return;s.drafts[id]=clone(value);save();}
function submit(id,a){const q=C.questions.find(x=>x.id===id);if(!q||s.screen!==id||s.answers[id]?.fixed||!valid(q,a))return false;const ok=correct(q,a);const old=s.answers[id];s.answers[id]={first:old?old.first:clone(a),final:clone(a),fixed:ok,attempts:(old?.attempts||0)+1};save();notify();return true;}
function help(){const q=C.questions.find(x=>x.id===s.screen);if(q&&s.answers[q.id]&&!s.answers[q.id].fixed)return submit(q.id,q.correct);return false;}
function next(){const i=screens.indexOf(s.screen),q=C.questions.find(x=>x.id===s.screen);if(q&&!s.answers[q.id]?.fixed)return false;if(i>=0&&i<screens.length-1){s.screen=screens[i+1];save();notify();return true;}return false;}
function interest(i){if(s.screen==='results'&&Number.isInteger(i)&&i>=0&&i<C.interests.length){s.interest=i;save();notify();}}
function leave(){save();s=fresh();notify();}
function scores(){const cats={desktop:0,database:0,interface:0,programming:0};let total=0,done=0;for(const q of C.questions){const a=s.answers[q.id];if(a?.fixed)done++;if(a&&correct(q,a.first)){cats[q.category]++;total++;}}return {total,done,cats};}
// Единое состояние приложения: все исправленные решения применяются к его модели.
function project(){const fixed=id=>s.answers[id]?.fixed;const value=id=>s.answers[id]?.final;
let rows=fixed('q02')?C.lessons.map(clone):[];if(fixed('q02'))rows.push({...clone(C.lessons[1]),id:6});if(fixed('q04'))rows=rows.filter(l=>l.id!==value('q04'));
return {fields:fixed('q02')?value('q02').map(i=>C.fields[i]):[],rows,filter:fixed('q03')?value('q03'):null,menu:fixed('q05')?value('q05').map(i=>C.menu[i]):[],button:fixed('q06')?value('q06'):null,empty:fixed('q07')?'В воскресенье занятий нет. Хорошего отдыха!':null,algorithm:fixed('q08')?value('q08'):null,condition:fixed('q09')?value('q09'):null,code:fixed('q10')?value('q10'):['schedule','empty'],ready:!!fixed('q10')};}
return {screens,start,resume,load,draft,submit,help,next,interest,leave,scores,project,correct,valid,get state(){return s;},get storageAvailable(){return available;}};})();
