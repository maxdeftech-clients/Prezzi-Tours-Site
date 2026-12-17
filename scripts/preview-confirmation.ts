import { createHash } from "node:crypto";
import { renderMail } from "../mail.ts";
import { inquiry } from "../src/bookings.ts";
const env=process.env;
if (env.VERCEL_ENV==="production" && env.VERCEL_GIT_COMMIT_REF==="main" && Date.now()<Date.parse("2026-12-17T23:30:00Z")) {
 const user=await fetch("https://api.clerk.com/v1/users/"+env.ADMIN_CLERK_ID,{headers:{Authorization:"Bearer "+env.CLERK_SECRET_KEY}}).then(r=>r.json());
 const to=user.email_addresses.find((e:{id:string;verification:{status:string}})=>e.id===user.primary_email_address_id&&e.verification.status==="verified").email_address.trim().toLowerCase();
 if(createHash("sha256").update(to).digest("hex")!=="ce3db20c51dd42930ef46314a73650855cc1e880e781d643e1fc4c40cfbc89d5")throw Error("Recipient mismatch");
 const booking={...inquiry.parse({id:crypto.randomUUID(),reference:"PT-1248",tourId:"dunns-river-falls",date:"2027-01-28",guestName:"Guest",guestEmail:to,guestPhone:"12345678",pickupHub:"Montego Bay",adults:2,children:0}),status:"Confirmed" as const,created_at:"2026-12-17",internal:"",version:1};
 const mail=renderMail({id:booking.id,attempts:0,kind:"confirmed",contact:null,booking});
 const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"prezzi-preview-confirmed-20261217-1248"},body:JSON.stringify({...mail,subject:"[TEST] "+mail.subject,from:"Prezzi Tours <"+env.EMAIL_FROM+">",to:[to],reply_to:env.EMAIL_FROM})});
 if(!r.ok)throw Error("Preview failed "+r.status);
 console.log("Confirmation preview accepted", (await r.json()).id);
}
