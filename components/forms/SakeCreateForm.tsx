"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import type { SakeCreateFormDict } from "@/lib/types";

type BreweryOption = {
  id: string;
  name: string;
};

type SakeCreateFormProps = {
  dict: SakeCreateFormDict;
  onCreated?: (sakeId: string) => void;
};

export default function SakeCreateForm({
  dict,
  onCreated,
}: SakeCreateFormProps) {
  const [breweries, setBreweries] = useState<BreweryOption[]>([]);
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [breweryName, setBreweryName] = useState("");
  const [typeLabel, setTypeLabel] = useState("");
  const [alcoholPercent, setAlcoholPercent] = useState("");
  const [rice, setRice] = useState("");
  const [riceNote, setRiceNote] = useState("");
  const [polishingRatio, setPolishingRatio] = useState("");
  const [polishingNote, setPolishingNote] = useState("");
  const [sakeMeterValue, setSakeMeterValue] = useState("");
  const [acidity, setAcidity] = useState("");
  const [aminoAcid, setAminoAcid] = useState("");
  const [yeast, setYeast] = useState("");
  const [labelImageUrl, setLabelImageUrl] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const loadMasterData = async () => {
      setLoadingMaster(true);
      setMessage("");

      const [{ data: breweryData, error: breweryError }, { error: classError }] =
        await Promise.all([
          supabaseBrowser.from("breweries").select("id, name").order("name"),
          supabaseBrowser.from("classifications").select("id, tokutei_meisho").order("tokutei_meisho"),
        ]);

      if (breweryError) {
        console.error("load breweries error:", breweryError);
      }

      if (classError) {
        console.error("load classifications error:", classError);
      }

      setBreweries((breweryData ?? []) as BreweryOption[]);
      setLoadingMaster(false);
    };

    loadMasterData();
  }, []);

  const resetForm = () => {
    setName("");
    setBreweryName("");
    setTypeLabel("");
    setAlcoholPercent("");
    setRice("");
    setRiceNote("");
    setPolishingRatio("");
    setPolishingNote("");
    setSakeMeterValue("");
    setAcidity("");
    setAminoAcid("");
    setYeast("");
    setLabelImageUrl("");
    setDescription("");
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    const {
      data: { user },
      error: userError,
    } = await supabaseBrowser.auth.getUser();

    if (userError || !user) {
      setMessage(dict.loginRequired);
      setSaving(false);
      return;
    }

    if (!name.trim()) {
      setMessage(dict.nameRequired);
      setSaving(false);
      return;
    }

    if (!breweryName.trim()) {
      setMessage(dict.breweryRequired);
      setSaving(false);
      return;
    }

    // brewery取得 or 新規作成
const trimmedBreweryName = breweryName.trim();

  if (!trimmedBreweryName) {
    setMessage(dict.breweryRequired);
    setSaving(false);
  return;
  }

let breweryId = "";

const { data: existingBrewery, error: brewerySearchError } =
  await supabaseBrowser
    .from("breweries")
    .select("id")
    .eq("name", trimmedBreweryName)
    .maybeSingle();

if (brewerySearchError) {
  console.error("brewery search error:", brewerySearchError);
  setMessage(dict.brewerySearchFailed);
  setSaving(false);
  return;
}

if (existingBrewery) {
  breweryId = existingBrewery.id;
} else {
  const { data: newBrewery, error: breweryInsertError } =
    await supabaseBrowser
      .from("breweries")
      .insert({name: trimmedBreweryName})
      .select("id")
      .single();

  if (breweryInsertError || !newBrewery) {
    console.error("brewery insert error:", breweryInsertError);
    setMessage(dict.breweryInsertFailed);
    setSaving(false);
    return;
  }

  breweryId = newBrewery.id;
  }

    const payload = {
      name: name.trim(),
      brewery_id: breweryId,
      created_by: user.id,
      type_label: typeLabel.trim() || null,
      alcohol_percent: alcoholPercent !== "" ? Number(alcoholPercent) : null,
      rice: rice.trim() || null,
      rice_note: riceNote.trim() || null,
      polishing_ratio: polishingRatio !== "" ? Number(polishingRatio) : null,
      polishing_note: polishingNote.trim() || null,
      sake_meter_value: sakeMeterValue.trim() || null,
      acidity: acidity !== "" ? Number(acidity) : null,
      amino_acid: aminoAcid !== "" ? Number(aminoAcid) : null,
      yeast: yeast.trim() || null,
      label_image_url: labelImageUrl.trim() || null,
      description: description.trim() || null,
    };

    const { data, error } = await supabaseBrowser
      .from("sakes")
      .insert(payload)
      .select("id")
      .single();
    
    if (error) {
      console.error("create sake error:", error);
      setMessage(dict.saveFailed);
    } else {
      setMessage(dict.saveSuccess);

      if (data && onCreated) {
        onCreated(data.id);
      }
      resetForm();
    }

    setSaving(false);
  };

  if (loadingMaster) {
    return <p>{dict.loadingMaster}</p>;
  }

  return (
    <div
      style={{
        maxWidth: "760px",
        margin: "24px auto",
        padding: "16px",
        border: "1px solid #ddd",
        borderRadius: "10px",
      }}
    >
      <h2 style={{ marginTop: 0 }}>{dict.title}</h2>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.nameLabel}</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.namePlaceholder}
        />
      </div>
      
      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.typeLabel}</label>
        <input
          value={typeLabel}
          onChange={(e) => setTypeLabel(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.typePlaceholder}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>
          {dict.breweryLabel}
        </label>

        <input
          value={breweryName}
          onChange={(e) => setBreweryName(e.target.value)}
          list="brewery-options"
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.breweryPlaceholder}
        />

        <datalist id="brewery-options">
          {breweries.map((brewery) => (
         <option key={brewery.id} value={brewery.name} />
        ))}
        </datalist>

        <p style={{ marginTop: "6px", fontSize: "0.85rem", color: "#666" }}>
          {dict.breweryHelp}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "12px",
        }}
      >
        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.alcoholPercent}</label>
          <input
            type="number"
            step="0.1"
            value={alcoholPercent}
            onChange={(e) => setAlcoholPercent(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder="14.0"
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.yeast}</label>
          <input
            value={yeast}
            onChange={(e) => setYeast(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder={dict.yeastPlaceholder}
          />
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.rice}</label>
        <input
          value={rice}
          onChange={(e) => setRice(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.ricePlaceholder}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.riceNote}</label>
        <textarea
          value={riceNote}
          onChange={(e) => setRiceNote(e.target.value)}
          rows={2}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.riceNotePlaceholder}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "12px",
        }}
      >
        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.polishingRatio}</label>
          <input
            type="number"
            step="0.1"
            value={polishingRatio}
            onChange={(e) => setPolishingRatio(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder="45"
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.polishingNote}</label>
          <input
            value={polishingNote}
            onChange={(e) => setPolishingNote(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder={dict.polishingNotePlaceholder}
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "12px",
          marginBottom: "12px",
        }}
      >
        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.sakeMeterValue}</label>
          <input
            value={sakeMeterValue}
            onChange={(e) => setSakeMeterValue(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder=""
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.acidity}</label>
          <input
            type="number"
            step="0.1"
            value={acidity}
            onChange={(e) => setAcidity(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder=""
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px" }}>{dict.aminoAcid}</label>
          <input
            type="number"
            step="0.1"
            value={aminoAcid}
            onChange={(e) => setAminoAcid(e.target.value)}
            style={{ width: "100%", padding: "8px" }}
            placeholder=""
          />
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.labelImageUrl}</label>
        <input
          value={labelImageUrl}
          onChange={(e) => setLabelImageUrl(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.labelImageUrlPlaceholder}
        />
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label style={{ display: "block", marginBottom: "4px" }}>{dict.description}</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          style={{ width: "100%", padding: "8px" }}
          placeholder={dict.descriptionPlaceholder}
        />
      </div>

      <button onClick={handleSave} 
              disabled={saving || !name.trim() || !breweryName.trim()}>
              {saving ? "保存中..." : "銘柄を登録"}
      </button>

      {message ? <p style={{ marginTop: "12px" }}>{message}</p> : null}
    </div>
  );
}