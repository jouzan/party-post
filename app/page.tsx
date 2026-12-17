'use client'
import {useState,useEffect} from 'react'
import {Mail,CalendarDays,MapPin,Copy,Plus,PenLine,Users,Check,RefreshCw} from 'lucide-react'
type Guest={name:string,answer:string,message:string}
type Party={id:string,title:string,whenAt:string,place:string,note:string,guests:Guest[]}
const login='/signin-with-chatgpt?return_to=%2F'
const empty={name:'',answer:'',message:''}
function details(p:Party){return <div className="details"><div><CalendarDays/>{new Date(p.whenAt).toLocaleString('en-US',{dateStyle:'full',timeStyle:'short'})} (local to venue)</div><div><MapPin/>{p.place}</div><p>{p.note}</p></div>}
export default function Page(){
const [list,setList]=useState<Party[]>([]),[party,setParty]=useState<Party>(),[view,set]=useState('loading'),[error,err]=useState(''),[busy,wait]=useState(false),[guest,reply]=useState(empty),[copied,copy]=useState(false),[key,token]=useState(''),[anon,loginNeeded]=useState(false)
async function load(id=''){
err('')
try{
const invite=new URLSearchParams(location.search).get('invite')
const res=await fetch('/api'+(invite?'?invite='+encodeURIComponent(invite):''),{cache:'no-store'})
if(!res.ok)throw Error(res.status===404?'This invitation could not be found.':'Could not load parties.')
const data=await res.json()
if(invite){
setParty(data.party)
let old
try{old=JSON.parse(localStorage.getItem('reply-'+invite)||'null')}catch{}
token(old?.key||crypto.randomUUID());reply(old?.guest||empty);set(old?'sent':'guest');return
}
loginNeeded(!!data.login)
const all=data.list||[]
setList(all)
const draft=sessionStorage.getItem('partyDraft')
if(draft&&!id){setParty(JSON.parse(draft));set('form');return}
const selected=all.find((p:Party)=>p.id===id)
setParty(selected);set(selected?'host':all.length?'list':'form')
}catch(e){err((e as Error).message);set('failed')}
}
useEffect(()=>{load()},[])
useEffect(()=>{if(view!=='host'||!party)return
let active=true
const timer=setInterval(async()=>{try{const r=await fetch('/api',{cache:'no-store'});const a=(await r.json()).list;const p=a?.find((x:Party)=>x.id===party.id);if(active&&p){setList(a);setParty(p)}}catch{}},20000)
return()=>{active=false;clearInterval(timer)}},[view,party?.id])
const inviteView=view==='guest'||view==='sent'
async function submit(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();err('');wait(true)
const fields=Object.fromEntries(new FormData(e.currentTarget))
const payload=inviteView?{invite:party?.id,key,...fields}:{...fields,id:party?.id||''}
try{
if(!inviteView&&anon){sessionStorage.setItem('partyDraft',JSON.stringify(payload));location.assign(login);return}
const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
if(!r.ok)throw Error()
const result=await r.json()
if(inviteView){
const g=fields as Guest;reply(g);set('sent')
try{localStorage.setItem('reply-'+party!.id,JSON.stringify({guest:g,key}))}catch{}
}else{sessionStorage.removeItem('partyDraft');copy(false);await load(result.id)}
}catch{err('Could not save. Check your details and try again.')}finally{wait(false)}
}
function create(){sessionStorage.removeItem('partyDraft');setParty(undefined);err('');set('form')}
const url=party?.id?location.origin+'/?invite='+party.id:''
return <main>
<header><div className="logo"><Mail size={32} strokeWidth={2.5}/>Party Post</div>
{!inviteView&&view!=='loading'&&view!=='failed'&&<nav>{list.length>0&&<button className="plain" onClick={()=>{set('list');err('');sessionStorage.removeItem('partyDraft')}}>My parties</button>}{view!=='form'?<button onClick={create}><Plus/>New party</button>:anon?<a href={login} target="_top">Host sign in</a>:null}</nav>}</header>
<div className="banner"><div><small>{inviteView?'YOU’RE INVITED':view==='host'?'PARTY DETAILS':'INVITATIONS & RSVPS'}</small><h1>{inviteView||view==='host'?party?.title:'Let’s party!'}</h1>
{inviteView||view==='host'?details(party!):<p>Create a party, share the link and see who’s coming.</p>}</div><img src="/post.svg" alt=""/></div>
{error&&<p role="alert">{error}</p>}
{view==='loading'&&<p>Loading…</p>}
{view==='failed'&&<button onClick={()=>load()}>Try again</button>}
{view==='form'&&<form onSubmit={submit} key={party?.id||'new'}><h2>{party?.id?'Edit party':'Create a party'}</h2>
<div className="grid"><label>Party name<input required name="title" maxLength={90} defaultValue={party?.title} placeholder="Friday night dinner"/></label>
<label>Date and time<input required type="datetime-local" name="whenAt" defaultValue={party?.whenAt}/></label>
<label className="full">Location<input required name="place" maxLength={180} defaultValue={party?.place} placeholder="Venue or address"/></label>
<label className="full">Message to guests <span>(optional)</span><textarea name="note" maxLength={600} defaultValue={party?.note} placeholder="What to bring, dress code, or anything else…"/></label></div>
<div className="actions"><button disabled={busy}>{busy?'Saving…':anon?'Sign in to create party':party?.id?'Save changes':'Create party'}</button>{anon&&<span>Guests can RSVP without an account.</span>}{party?.id&&<button type="button" className="plain" onClick={()=>{sessionStorage.removeItem('partyDraft');load(party.id)}}>Cancel</button>}</div></form>}
{view==='list'&&<section><h2>My parties</h2>{list.map(p=><button className="row" key={p.id} onClick={()=>{copy(false);setParty(p);set('host')}}><b>{p.title}</b><span>{new Date(p.whenAt).toLocaleDateString()} · {p.guests.length} replies</span></button>)}</section>}
{view==='host'&&party&&<section><div className="actions"><button onClick={async()=>{try{await navigator.clipboard.writeText(url);copy(true);setTimeout(()=>copy(false),2500)}catch{err('Select the invitation link below to copy it manually.')}}}>{copied?<Check/>:<Copy/>}{copied?'Copied!':'Copy invite link'}</button><a href={url} target="_blank" rel="noreferrer">Preview invite</a><button className="plain" onClick={()=>set('form')}><PenLine/>Edit party</button></div>
<input aria-label="Invitation link" readOnly value={url} onClick={e=>e.currentTarget.select()}/><p>Anyone with this link can see the party details and RSVP.</p>
<div className="actions"><h2><Users/> Guest list</h2><button className="plain" onClick={()=>load(party.id)}><RefreshCw/>Refresh</button></div>
<p>{party.guests.filter(g=>g.answer==='Yes').length} going · {party.guests.filter(g=>g.answer==='No').length} can’t make it</p>
{!party.guests.length&&<p>Replies will appear here when your friends RSVP.</p>}
{party.guests.map((g,i)=><div className="row" key={i}><div><b>{g.name}</b><p>{g.message}</p></div><strong>{g.answer==='Yes'?'Going':'Can’t make it'}</strong></div>)}</section>}
{view==='guest'&&<form onSubmit={submit}><h2>Can you make it?</h2><label>Your name<input required name="name" maxLength={70} defaultValue={guest.name} placeholder="First and last name"/></label>
<div className="choices">{['Yes','No'].map(a=><label key={a}><input type="radio" name="answer" required defaultChecked={guest.answer===a} value={a}/>{a==='Yes'?'Yes, I’m in!':'Can’t make it'}</label>)}</div>
<label>Note to the host <span>(optional)</span><textarea name="message" maxLength={300} defaultValue={guest.message}/></label><button disabled={busy}>{busy?'Sending…':'Send RSVP'}</button></form>}
{view==='sent'&&<section><h2>RSVP received!</h2><p>{guest.name} · {guest.answer==='Yes'?'Going':'Can’t make it'}</p><button onClick={()=>set('guest')}>Change my RSVP</button><button className="plain" onClick={()=>{token(crypto.randomUUID());reply(empty);set('guest')}}>RSVP for another guest</button></section>}
</main>}
