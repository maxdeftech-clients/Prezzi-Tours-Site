import {createHash} from 'node:crypto'
import {renderMail} from '../mail.ts'
import {refund, type Cancellation,type Stage} from '../src/cancellation.ts'
import type {Booking} from '../src/bookings.ts'
const hash=(s:string)=>createHash('sha256').update(s).digest('hex')
export default {async fetch(req:Request){
 if(req.method!=='POST'||process.env.VERCEL_ENV!=='production'||Date.now()>1797591315252||hash(req.headers.get('authorization')||'')!=='2f1465f2368ed0b9f58c40571296222d159c5b7f791bb2b99e64d5ecb846f06a')return new Response(null,{status:404})
 const recipient=await req.text()
 if(hash(recipient)!=='ce3db20c51dd42930ef46314a73650855cc1e880e781d643e1fc4c40cfbc89d5')return new Response(null,{status:403})
 const {RESEND_API_KEY:key,EMAIL_FROM:from}=process.env
 if(!key||!from)return new Response(null,{status:503})
 const updated='2026-12-18T10:40:00Z'
 const stages:Stage[]=['Requested','Approved','Processing','Refunded','Declined','Manual review','Failed','No refund due']
 const batch=stages.flatMap((state,i)=>{
 const company=state==='Manual review'
 const deposit=state==='Failed'
 const payment:Booking['payment']=state==='No refund due'?null:{state:'paid',phase:deposit?'deposit':'full',currency:'JMD',deposit:deposit?9480:31600,balance:deposit?22120:0,captured:true,transaction:'TEST-ONLY',event:'payment.success',updated}
 const cancellation:Cancellation={...refund(payment,company),updated,state,source:company?'Prezzi Tours':'Customer',reason:company?'Weather conditions':'Travel plans changed',message:state==='Declined'?'Please contact us to discuss your updated travel dates.':''}
 const booking={id:'test',status:['Requested','Declined'].includes(state)?'Confirmed':'Cancelled',date:'2027-01-28',created_at:updated,service:'dunns-river-falls',adults:2,name:'Alex Example',email:recipient,phone:'+1 876 555 0100',pickup:'Montego Bay',amount:200,notes:'TEST-PT-0'+(i+1)+'\nGuests',payment,cancellation} as Booking
 return (['cancel_guest','cancel_admin'] as const).map(kind=>{
 const mail=renderMail({id:'test',kind,booking,cancellation,attempts:0,contact:null})
 return {...mail,subject:'[TEST '+(i+1)+'/8 · '+(kind==='cancel_guest'?'Customer':'Admin')+'] '+mail.subject,from:'Prezzi Tours <'+from+'>',to:[recipient]}
 })
 })
 const res=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'prezzi-cancellation-previews-0424704-20261218'},body:JSON.stringify(batch)})
 const result=await res.json()
 return Response.json({status:res.status,accepted:result.data?.filter((item:{id:string})=>item.id).length,error:result.name,message:result.message})
}}
