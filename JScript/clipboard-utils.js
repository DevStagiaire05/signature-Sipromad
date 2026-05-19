function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMadagascarPhoneForDisplay(value) {
  const rawValue = String(value || "").trim();
  if (!rawValue) {
    return "";
  }

  const compact = rawValue.replace(/[\s().-]/g, "");

  if (/^\+261\d{9}$/.test(compact)) {
    const local = compact.slice(4);
    return `+261 ${local.slice(0, 2)} ${local.slice(2, 4)} ${local.slice(4, 7)} ${local.slice(7, 9)}`;
  }

  if (/^261\d{9}$/.test(compact)) {
    const local = compact.slice(3);
    return `+261 ${local.slice(0, 2)} ${local.slice(2, 4)} ${local.slice(4, 7)} ${local.slice(7, 9)}`;
  }

  if (/^0\d{9}$/.test(compact)) {
    return `${compact.slice(0, 3)} ${compact.slice(3, 5)} ${compact.slice(5, 8)} ${compact.slice(8, 10)}`;
  }

  if (/^\d{9}$/.test(compact)) {
    return `${compact.slice(0, 2)} ${compact.slice(2, 4)} ${compact.slice(4, 7)} ${compact.slice(7, 9)}`;
  }

  return rawValue.replace(/\s+/g, " ");
}

function normalizeSignatureHtmlForOutlook(html) {
  const container = document.createElement("div");
  container.innerHTML = html;

  container.querySelectorAll("script").forEach((node) => node.remove());
  container.querySelectorAll("*").forEach((node) => {
    Array.from(node.attributes).forEach((attr) => {
      if (/^on/i.test(attr.name)) {
        node.removeAttribute(attr.name);
      }
    });
  });

  return container.innerHTML;
}

function showToast(message, type = "info") {
  const id = "toast-container";
  let container = document.getElementById(id);
  if (!container) {
    container = document.createElement("div");
    container.id = id;
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("toast-visible"));

  setTimeout(() => {
    toast.classList.remove("toast-visible");
    setTimeout(() => {
      toast.remove();
      if (container.childElementCount === 0) {
        container.remove();
      }
    }, 220);
  }, 2200);
}

async function copyHtmlToClipboard(html) {
  if (navigator.clipboard && window.ClipboardItem) {
    const item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([html], { type: "text/plain" })
    });
    await navigator.clipboard.write([item]);
    return true;
  }

  const tempDiv = document.createElement("div");
  tempDiv.style.position = "absolute";
  tempDiv.style.left = "-9999px";
  tempDiv.innerHTML = html;
  document.body.appendChild(tempDiv);

  const range = document.createRange();
  range.selectNodeContents(tempDiv);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);

  try {
    document.execCommand("copy");
    return true;
  } catch (error) {
    console.warn("Fallback copy error:", error);
    return false;
  } finally {
    selection.removeAllRanges();
    document.body.removeChild(tempDiv);
  }
}
