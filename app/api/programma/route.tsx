import { createClient } from "@/lib/supabase/client";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('culturele_instellingen')
    .select('id, naam_instelling, bezoekadres, beschrijving_instelling, beschrijving_activiteit, aantal_klassen_per_tijdslot, tijdsduur_minuten, website, logo_url')
    .eq('status', 'approved')
    .order('naam_instelling', { ascending: true });

  if (error) {
    console.error("Error fetching programma:", error);
    return NextResponse.json({ error: 'Error fetching programma' }, { status: 500 });
  }

  return NextResponse.json(data, { status: 200 });
}