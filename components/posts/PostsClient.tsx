"use client";

import { useState } from "react";

import SakeCreateForm from "@/components/forms/SakeCreateForm";
import TastingNoteForm from "@/components/forms/TastingNoteForm";
import  FixedNav  from "@/components/FixedNav";
import type { Dict } from "@/lib/types";

type PostsClientProps = {
  lang: string;
  dict: Dict;
};

export default function PostsClient({ lang, dict:d }: PostsClientProps) {

  const [createdSakeId, setCreatedSakeId] =
    useState<string | null>(null);

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: 24,
        paddingBottom: 72,
      }}
    >
      <h1>{d.postsPage.title}</h1>

      <SakeCreateForm
        dict={d.sakeCreateForm}
        onCreated={(sakeId) => {
          setCreatedSakeId(sakeId);
        }}
      />

      {createdSakeId ? (
        <section style={{ marginTop: 40 }}>
          <h2>{d.postsPage.tastingTitle}</h2>

          <TastingNoteForm
            sakeId={createdSakeId}
            eventId={null}
            dict={d.tastingNoteForm}
          />
        </section>
      ) : null}
      <FixedNav lang={lang} dict={d.fixedNav} />
    </main>
  );
}