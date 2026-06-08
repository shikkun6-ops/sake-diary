"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export async function publishImport(batchId: string) {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.rpc("publish_event_import_batch", {
    p_batch_id: batchId,
  });

  if (error) {
    throw new Error(error.message);
  }

  redirect(`/admin/events/review/${batchId}?published=1`);
}