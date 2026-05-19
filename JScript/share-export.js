const ShareExportModel = {
  getPreviewElement() {
    return document.getElementById("preview");
  },

  async getGeneratedSignatureHtml() {
    if (typeof generateOutlookSignatureHtmlFromForm === "function") {
      return generateOutlookSignatureHtmlFromForm();
    }
    const preview = this.getPreviewElement();
    const rawHtml = String(preview && preview.innerHTML ? preview.innerHTML : "").trim();
    if (!rawHtml) {
      return "";
    }
    return typeof normalizeSignatureHtmlForOutlook === "function"
      ? normalizeSignatureHtmlForOutlook(rawHtml)
      : rawHtml;
  },

  getEmployeeName() {
    const input = document.getElementById("name");
    return String(input && input.value ? input.value : "").trim();
  }
};

const ShareExportView = {
  slugify(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "signature";
  },

  buildFilename(employeeName) {
    const now = new Date();
    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `signature-sipromad-${this.slugify(employeeName || "signature")}-${yyyy}${mm}${dd}.html`;
  },

  buildShareHtmlPage(params) {
    const { signatureHtml, employeeName } = params;
    const safeEmployee = escapeHtml(employeeName || "Signature");

    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Signature SIPROMAD - ${safeEmployee}</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Segoe UI", Tahoma, Arial, sans-serif; background: #f4f6f8; color: #1b2430; padding: 24px 14px; }
    .shell { width: min(980px, 100%); margin: 0 auto; background: #fff; border: 1px solid #d8e0ea; border-radius: 14px; padding: 14px; box-shadow: 0 8px 24px rgba(25, 40, 60, 0.08); }
    .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
    .title { font-size: 14px; font-weight: 700; color: #1f3f67; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button { border: 0; border-radius: 999px; padding: 9px 14px; color: #fff; font-size: 13px; font-weight: 700; cursor: pointer; background: #1560e6; }
    .signature-wrap { border: 1px solid #d8e0ea; border-radius: 10px; padding: 10px; overflow-x: auto; background: #fff; }
    .hint { margin-top: 10px; font-size: 12px; color: #1f3f67; background: #eaf2ff; border: 1px solid #c9dcff; border-radius: 10px; padding: 9px 10px; font-weight: 600; }
    .status { margin-top: 10px; min-height: 30px; display: flex; align-items: center; }
    .notice { margin-top: 10px; font-size: 12px; color: #6a2f00; background: #fff4e5; border: 1px solid #ffd8a8; border-radius: 10px; padding: 9px 10px; font-weight: 700; }
    .status-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px; font-size: 12px; font-weight: 800; background: #0f846b; color: #fff; }
    .status-chip.error { background: #c62828; }
  </style>
</head>
<body>
  <div class="shell">
    <div class="toolbar">
      <div class="title">Signature SIPROMAD - ${safeEmployee}</div>
      <div class="actions"><button type="button" id="btn-copy">Copier la signature</button></div>
    </div>
    <div class="signature-wrap"><div id="signature-source">${signatureHtml}</div></div>
    <div class="hint">📌 Ouvrez ce fichier, cliquez sur "Copier la signature", puis collez dans la signature Outlook.</div>
    <div class="status" id="status"></div>
    <div class="notice">⚠️ Il est interdit de modifier ou d'altérer le contenu du code de cette signature. Toute modification peut compromettre son bon fonctionnement.</div>
  </div>
  <script>
    (function () {
      const source = document.getElementById("signature-source");
      const status = document.getElementById("status");
      const btnCopy = document.getElementById("btn-copy");
      function setStatus(message, isError) {
        if (!message) { status.innerHTML = ""; return; }
        const chipClass = isError ? "status-chip error" : "status-chip";
        const icon = isError ? "⚠️" : "✅";
        status.innerHTML = '<span class="' + chipClass + '">' + icon + ' ' + message + '</span>';
      }
      async function copySignature() {
        const html = source.innerHTML;
        if (!html) { setStatus("Aucune signature à copier.", true); return; }
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            const item = new ClipboardItem({
              "text/html": new Blob([html], { type: "text/html" }),
              "text/plain": new Blob([source.textContent || ""], { type: "text/plain" })
            });
            await navigator.clipboard.write([item]);
            setStatus("Signature copiée.");
            return;
          }
          const range = document.createRange();
          range.selectNodeContents(source);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          document.execCommand("copy");
          selection.removeAllRanges();
          setStatus("Signature copiée.");
        } catch {
          setStatus("Copie impossible sur cet appareil.", true);
        }
      }
      btnCopy.addEventListener("click", copySignature);
    })();
  </script>
</body>
</html>`;
  }
};

const ShareExportController = {
  async downloadShareableSignatureHtml() {
    try {
      const signatureHtml = await ShareExportModel.getGeneratedSignatureHtml();
      if (!signatureHtml) {
        showToast("Générez d'abord la signature avant de télécharger.", "warning");
        return;
      }

      const employeeName = ShareExportModel.getEmployeeName();
      const pageHtml = ShareExportView.buildShareHtmlPage({ signatureHtml, employeeName });
      const filename = ShareExportView.buildFilename(employeeName);
      const blob = new Blob([pageHtml], { type: "text/html;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(blobUrl);
      showToast("Page HTML partageable téléchargée.", "success");
    } catch (error) {
      showToast("Impossible de générer la version Outlook pour le HTML partageable.", "error");
      console.error("Erreur export HTML partageable:", error);
    }
  }
};

window.downloadShareableSignatureHtml = () => ShareExportController.downloadShareableSignatureHtml();
