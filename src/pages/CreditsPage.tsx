import { useEffect, useState } from "react";
import { ErrorState, LoadingState } from "../components/feedback/States";

interface Credit {
  file: string;
  product: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

export function CreditsPage() {
  const [credits, setCredits] = useState<Credit[] | "error" | null>(null);

  useEffect(() => {
    fetch("/catalog/credits.json")
      .then((response) => response.json() as Promise<Credit[]>)
      .then(setCredits)
      .catch(() => setCredits("error"));
  }, []);

  if (credits === null) return <LoadingState />;
  if (credits === "error") return <ErrorState message="No pudimos cargar los créditos." />;

  return (
    <>
      <h1 className="mb-2 text-3xl">Créditos de fotografías</h1>
      <p className="mb-5 text-muted">Fotos de Wikimedia Commons, redimensionadas y recortadas para el catálogo. Las marcas pertenecen a sus dueños.</p>
      <ul className="grid gap-2 text-sm">
        {credits.map((c) => (
          <li key={c.file}>
            {c.product}: <a href={c.source} className="text-accent underline" rel="noreferrer" target="_blank">foto</a> de {c.author},{" "}
            {c.licenseUrl ? <a href={c.licenseUrl} className="underline" rel="noreferrer" target="_blank">{c.license}</a> : c.license}
          </li>
        ))}
      </ul>
    </>
  );
}
