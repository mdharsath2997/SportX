"use client";

import { useState } from "react";
import { Save, UserRound } from "lucide-react";
import { Button, Card, CardHeader, CardContent, Input, Label, PageHeader, Select, Badge } from "@/components/ui";
import { getSession, getAthlete, updateAthlete } from "@/lib/data/store";

export default function ProfilePage() {
  const session = getSession();
  const athlete = session?.role === "ATHLETE" ? getAthlete(session.userId) : undefined;
  const [saved, setSaved] = useState(false);
  if (!athlete) return <Card className="p-8"><p className="text-sm text-zinc-600">Profile is available for the demo athlete account.</p></Card>;
  return <div>
    <PageHeader title="Profile" subtitle="Keep your athlete details up to date." />
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <CardHeader title="Athlete information" subtitle="Used to personalize prototype assessments." className="px-0 pt-0" />
        <form className="grid gap-5 px-0 pt-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); updateAthlete(athlete.id, { name: String(f.get("name")), age: Number(f.get("age")), heightCm: Number(f.get("heightCm")), weightKg: Number(f.get("weightKg")), location: String(f.get("location")), experience: String(f.get("experience")), gender: String(f.get("gender")) as "M" | "F" }); setSaved(true); }}>
          <div className="sm:col-span-2"><Label>Name</Label><Input name="name" defaultValue={athlete.name} /></div>
          <div><Label>Age</Label><Input name="age" type="number" min="10" max="80" defaultValue={athlete.age} /></div>
          <div><Label>Gender</Label><Select name="gender" defaultValue={athlete.gender}><option value="M">Male</option><option value="F">Female</option></Select></div>
          <div><Label>Height (cm)</Label><Input name="heightCm" type="number" defaultValue={athlete.heightCm} /></div>
          <div><Label>Weight (kg)</Label><Input name="weightKg" type="number" defaultValue={athlete.weightKg} /></div>
          <div><Label>Location</Label><Input name="location" defaultValue={athlete.location} /></div>
          <div><Label>Experience</Label><Input name="experience" defaultValue={athlete.experience} /></div>
          <div className="flex items-center gap-3 sm:col-span-2"><Button type="submit"><Save className="h-4 w-4" /> Save changes</Button>{saved && <Badge tone="green">Saved locally</Badge>}</div>
        </form>
      </Card>
      <Card className="h-fit p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><UserRound className="h-6 w-6" /></span>
        <h2 className="mt-4 font-semibold text-zinc-900">{athlete.name}</h2><p className="mt-1 text-sm text-zinc-500">{athlete.primarySport} · {athlete.location}</p>
        <div className="mt-5 space-y-3 text-sm text-zinc-600"><p><span className="font-medium text-zinc-900">Experience:</span> {athlete.experience}</p><p><span className="font-medium text-zinc-900">Height:</span> {athlete.heightCm} cm</p><p><span className="font-medium text-zinc-900">Weight:</span> {athlete.weightKg} kg</p></div>
      </Card>
    </div>
  </div>;
}
