import {getDb} from '../../db'
import {parties,replies} from '../../db/schema'
import {eq,and,inArray} from 'drizzle-orm'
import {getChatGPTUser} from '../chatgpt-auth'
export const dynamic='force-dynamic'
function json(x:unknown,status=200){return Response.json(x,{status,headers:{'Cache-Control':'private,no-store'}})}
export async function GET(req:Request){
 const db=getDb(), id=new URL(req.url).searchParams.get('invite')
 if(id){
 const [p]=await db.select().from(parties).where(eq(parties.id,id))
 if(!p)return json({error:'Invitation not found.'},404)
 return json({party:{id,title:p.title,whenAt:p.whenAt,place:p.place,note:p.note}})
 }
 const user=await getChatGPTUser()
 if(!user)return json({login:true})
 const list=await db.select().from(parties).where(eq(parties.owner,user.userId)).orderBy(parties.whenAt)
 const guests=list.length?await db.select({party:replies.party,name:replies.name,answer:replies.answer,message:replies.message}).from(replies).where(inArray(replies.party,list.map(p=>p.id))):[]
 return json({list:list.map(({owner,...p})=>({...p,guests:guests.filter(r=>r.party===p.id)}))})
}
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>10000)return json({},400)
 const b=await req.json().catch(()=>null) as Record<string,string>
 const valid=(v:string,n:number)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
 if(!b)return json({},400)
 const db=getDb()
 if(b.invite){
 if(!valid(b.name,70)||!['Yes','No'].includes(b.answer)||typeof b.message!=='string'||b.message.length>300||!/^[-a-f0-9]{36}$/.test(b.key))return json({},400)
 const [p]=await db.select({id:parties.id}).from(parties).where(eq(parties.id,b.invite))
 if(!p)return json({},404)
 const fields={name:b.name.trim(),answer:b.answer,message:b.message.trim()}
 await db.insert(replies).values({...fields,party:p.id,id:p.id+b.key}).onConflictDoUpdate({target:replies.id,set:fields})
 return json({ok:true})
 }
 const user=await getChatGPTUser()
 if(!user)return json({login:true},401)
 if(!valid(b.title,90)||!valid(b.place,180)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(b.whenAt)||isNaN(Date.parse(b.whenAt))||typeof b.note!=='string'||b.note.length>600)return json({},400)
 const fields={title:b.title.trim(),whenAt:b.whenAt,place:b.place.trim(),note:b.note.trim()},id=b.id||crypto.randomUUID()
 if(b.id){
 const rows=await db.update(parties).set(fields).where(and(eq(parties.owner,user.userId),eq(parties.id,id))).returning({id:parties.id})
 if(!rows.length)return json({},404)
 }else await db.insert(parties).values({...fields,id,owner:user.userId})
 return json({id})
}
