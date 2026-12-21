export function GreenVaultWordmark({
  size = "hero",
}: {
  size?: "hero" | "header";
}) {
  if (size === "header") {
    return (
      <span className="gv-wordmark gv-wordmark-header">
        <span className="gv-wordmark-green">Green Vault</span>
      </span>
    );
  }

  return (
    <span className="gv-wordmark gv-wordmark-hero">
      <span className="gv-wordmark-green">Green</span>
      <span className="gv-wordmark-vault">Vault</span>
    </span>
  );
}
