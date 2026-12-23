import { ok, fail, requireRole } from "@/lib/server";
// Validates image uploads. Cloudinary when configured; otherwise returns a capped
// data-URL labelled as local/demo storage so local workflows genuinely work.
export async function POST(req){ const {error}=await requireRole(); if(error)return error;
 const form=await req.formData().catch(()=>null); const file=form?.get("file");
 if(!file||typeof file==="string") return fail("No image file received.",422);
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)) return fail("Only JPG, PNG or WebP images are allowed.",422);
 if(file.size>2*1024*1024) return fail("Image must be 2 MB or smaller.",422);
 const buf=Buffer.from(await file.arrayBuffer());
 if(process.env.CLOUDINARY_CLOUD_NAME&&process.env.CLOUDINARY_API_KEY&&process.env.CLOUDINARY_API_SECRET){
   try{ const {v2:cloudinary}=await import("cloudinary");
     cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET});
     const res=await new Promise((resolve,reject)=>{ const s=cloudinary.uploader.upload_stream({folder:"clean-karachi"},(e,r)=>e?reject(e):resolve(r)); s.end(buf); });
     return ok({url:res.secure_url,storage:"cloudinary"});
   }catch(e){ return fail(`Cloudinary upload failed: ${e.message}`,502); }
 }
 return ok({url:`data:${file.type};base64,${buf.toString("base64")}`,storage:"local-demo (configure Cloudinary for production)"}); }
