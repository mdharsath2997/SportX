import { NextResponse } from "next/server"; import { DEMO_USERS } from "@/lib/data/seed"; export async function GET(){return NextResponse.json({ok:true,users:DEMO_USERS});}
