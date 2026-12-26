(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.BounzyFeedback=v})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='bounzy.feedback.draft.v1';
const CATEGORIES=['Spielsteuerung','Grafik und Sound','Level und Schwierigkeit','Fehler im Spiel','Neue Ideen und Lob'];
// Only a verified, published responder URL is allowed here. No credentials, owner addresses or endpoint tokens.
const FORM_URL='https://docs.google.com/forms/d/e/1FAIpQLScBkWfRBf8LNSIJkoX5FoGZZEyQH0jKAEl2c_ZeviUqZNrUAw/viewform';
const blank=()=>({version:1,category:'',message:''});
const normalize=v=>({version:1,category:CATEGORIES.includes(v?.category)?v.category:'',message:typeof v?.message==='string'?v.message.slice(0,500):''});
function read(store){try{return normalize(JSON.parse(store.getItem(KEY)||'null'));}catch(_){return blank();}}
function save(store,value){const data=normalize(value);try{const encoded=JSON.stringify(data);store.setItem(KEY,encoded);return store.getItem(KEY)===encoded;}catch(_){return false;}}
function clear(store){try{store.removeItem(KEY);return store.getItem(KEY)===null;}catch(_){return false;}}
function validate(value){const d=normalize(value);if(!d.category)return 'Wähle ein Thema aus.';if(!d.message.trim())return 'Schreibe bitte einen kurzen Vorschlag.';return '';}
function format(value){const d=normalize(value);return 'Bounzy der Bäcker – Feedback\nThema: '+d.category+'\nVorschlag: '+d.message.trim();}
function formUrl(url=FORM_URL){try{const u=new URL(url);return /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform$/.test(u.href)?u.href:'';}catch(_){return '';}}
return {KEY,CATEGORIES,FORM_URL,read,save,clear,normalize,validate,format,formUrl};
});
