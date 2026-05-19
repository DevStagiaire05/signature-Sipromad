const SIGNATURE_FIELD_IDS = ["name", "role", "subsidiary", "email", "phone"];
const SUBSIDIARY_OPTIONS = [
  "Groupe Sipromad",
  "Aviation",
  "Distribution",
  "Immobilier",
  "Industrie",
  "Gte",
  "MyStore",
  "Silver Wings",
  "Trapmad",
  "Spah"
];

const FIELD_RULES = {
  name: { maxLength: 50, requiredMessage: "* Veuillez remplir le nom.", invalidMessage: "* Le nom ne doit pas dépasser 50 caractères." },
  role: { maxLength: 80, optional: true, requiredMessage: "", invalidMessage: "* Le poste ne doit pas dépasser 80 caractères." },
  subsidiary: { maxLength: 40, requiredMessage: "* Veuillez choisir la filiale d'appartenance.", invalidMessage: "* La filiale sélectionnée est invalide." },
  email: { maxLength: 100, requiredMessage: "* Veuillez remplir l'email.", invalidMessage: "* Veuillez saisir un email valide (max 100 caractères)." },
  phone: { maxLength: 25, requiredMessage: "* Veuillez remplir le téléphone.", invalidMessage: "* Veuillez saisir un téléphone valide (max 25 caractères)." }
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9][0-9\s().-]{5,24}$/;

function setCopyButtonsVisibility(isVisible) {
  [document.getElementById("btn-outlook"), document.getElementById("btn-share-html")].forEach((button) => {
    if (button) {
      button.classList.toggle("is-hidden", !isVisible);
    }
  });
}

function getSignatureFormValues() {
  return {
    name: document.getElementById("name").value.trim(),
    role: document.getElementById("role").value.trim(),
    subsidiary: document.getElementById("subsidiary").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim()
  };
}

function setFieldAlertVisibility(fieldId, isVisible) {
  const alertNode = document.getElementById(`alert-${fieldId}`);
  if (alertNode) {
    alertNode.classList.toggle("is-hidden", !isVisible);
  }
}

function setFieldAlertMessage(fieldId, message) {
  const alertNode = document.getElementById(`alert-${fieldId}`);
  if (alertNode) {
    alertNode.textContent = message;
  }
}

function hasAnyFieldAlertVisible() {
  return SIGNATURE_FIELD_IDS.some((id) => {
    const alertNode = document.getElementById(`alert-${id}`);
    return alertNode && !alertNode.classList.contains("is-hidden");
  });
}

function validateFieldValue(fieldId, value) {
  const rule = FIELD_RULES[fieldId];
  if (!rule) {
    return { isValid: true, message: "" };
  }

  if (!value) {
    return rule.optional ? { isValid: true, message: "" } : { isValid: false, message: rule.requiredMessage };
  }

  if (value.length > rule.maxLength) {
    return { isValid: false, message: rule.invalidMessage };
  }

  if (fieldId === "email" && !EMAIL_REGEX.test(value)) {
    return { isValid: false, message: rule.invalidMessage };
  }

  if (fieldId === "subsidiary" && !SUBSIDIARY_OPTIONS.includes(value)) {
    return { isValid: false, message: rule.invalidMessage };
  }

  if (fieldId === "phone" && !PHONE_REGEX.test(value)) {
    return { isValid: false, message: rule.invalidMessage };
  }

  return { isValid: true, message: "" };
}

function validateSignatureValues(showAlerts) {
  const values = getSignatureFormValues();
  let isComplete = true;

  SIGNATURE_FIELD_IDS.forEach((fieldId) => {
    const validationResult = validateFieldValue(fieldId, values[fieldId]);
    if (!validationResult.isValid) {
      isComplete = false;
    }
    if (showAlerts) {
      setFieldAlertMessage(fieldId, validationResult.message);
      setFieldAlertVisibility(fieldId, !validationResult.isValid);
    }
  });

  return { values, isComplete };
}

function handleSignatureInputsChanged() {
  setCopyButtonsVisibility(false);
  if (hasAnyFieldAlertVisible()) {
    validateSignatureValues(true);
  }
}

function buildSignatureHtml(values, mode = "preview") {
  const { name, role, subsidiary, email, phone } = values;
  const metrics = getLayoutMetrics(mode);
  const { layoutWidth, leftWidth } = getSignatureColumnWidths(mode);
  const primaryLogoInnerTopPadding = Number(metrics.primaryLogoInnerTopPadding) || 6;
  const bannerWidth = Number(window.SIGNATURE_CONFIG[mode === "outlook" ? "outlookBannerFrameWidth" : "previewBannerFrameWidth"]) || layoutWidth;
  const safeBannerImageSrc = getSafeImageUrl(window.SIGNATURE_CONFIG.bannerImageSrc);
  const bannerFrameBorderColor = escapeHtml(window.SIGNATURE_CONFIG.bannerFrameBorderColor || "#e6e6e6");
  const safeName = escapeHtml(name);
  const safeRole = escapeHtml(role);
  const safeEmail = escapeHtml(email);
  const formattedPhone = formatMadagascarPhoneForDisplay(phone);
  const safePhone = escapeHtml(formattedPhone);
  const safeAddress = escapeHtml(window.SIGNATURE_CONFIG.address);
  const primaryLogo = getPrimaryLogoConfig(subsidiary);
  const cleanPhone = phone.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  const safeTelHref = `tel:${escapeHtml(cleanPhone)}`;
  const safeMailHref = `mailto:${safeEmail}`;
  const isPrimaryLogoLinkEnabled = Boolean(window.SIGNATURE_CONFIG.enablePrimaryLogoLink) && primaryLogo.href !== "#";
  const primaryLogoImageHtml = `<img src="${primaryLogo.src}" width="${primaryLogo.width}" border="0" style="display:block; width:${primaryLogo.width}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt="${primaryLogo.alt}">`;
  const primaryLogoHtml = isPrimaryLogoLinkEnabled
    ? `<a href="${primaryLogo.href}" target="_blank" style="text-decoration:none;">${primaryLogoImageHtml}</a>`
    : primaryLogoImageHtml;
  const roleHtml = safeRole
    ? `<p style="margin:1px 0 2px 0; font-size:13px; color:#0F846B; font-style:italic; font-weight:700; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeRole}</p>`
    : `<p style="margin:0 0 4px 0; font-size:1px; line-height:1px;">&nbsp;</p>`;

  return `
<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${layoutWidth}" style="width:${layoutWidth}px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif; color:#1f1f1f; line-height:1.25; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; table-layout:fixed;">
  <tr>
    <td width="${leftWidth}" valign="top" align="left" style="width:${leftWidth}px; padding:${metrics.previewTopPadding}px ${metrics.logoCellPaddingRight}px 0 ${metrics.logoInsetLeft}px; text-align:left; vertical-align:top;">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="left" width="${metrics.primaryLogoBoxWidth}" height="${metrics.primaryLogoBoxHeight}" style="width:${metrics.primaryLogoBoxWidth}px; height:${metrics.primaryLogoBoxHeight}px; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          <td align="center" valign="middle" style="text-align:center; vertical-align:middle; padding-top:${primaryLogoInnerTopPadding}px;">${primaryLogoHtml}</td>
        </tr>
      </table>
    </td>
    <td valign="top" style="padding-top:2px; padding-left:${metrics.contentCellPaddingLeft}px; vertical-align:top">
      <p style="margin:0; font-size:16px; font-weight:700; color:#111; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeName}</p>
      ${roleHtml}
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="font-size:12px; color:#1f1f1f; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          <td style="padding:2px ${metrics.contactIconGap}px 2px 0; vertical-align:middle;">${getContactIconHtml("email", "Email")}</td>
          <td style="padding:2px 0; vertical-align:middle; line-height:14px;"><a class="sig-email-link" href="${safeMailHref}" style="text-decoration:none !important; color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; font-weight:700; line-height:14px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><span style="color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important;">${safeEmail}</span></a></td>
        </tr>
        <tr>
          <td style="padding:2px ${metrics.contactIconGap}px 2px 0; vertical-align:middle;">${getContactIconHtml("phone", "Telephone")}</td>
          <td style="padding:2px 0; vertical-align:middle; line-height:14px;"><a class="sig-phone-link" href="${safeTelHref}" style="text-decoration:none !important; color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; font-weight:700; line-height:14px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><span style="color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important;">${safePhone}</span></a></td>
        </tr>
        <tr>
          <td style="padding:2px ${metrics.contactIconGap}px 2px 0; vertical-align:middle;">${getContactIconHtml("address", "Adresse")}</td>
          <td style="padding:2px 0; color:#1f1f1f; font-weight:700; vertical-align:middle; line-height:14px; white-space:normal; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeAddress}</td>
        </tr>
        <tr>
          <td style="padding:0 ${metrics.contactIconGap}px 0 0;"></td>
          <td style="padding:0;">${getSocialIconsTableHtml()}</td>
        </tr>
      </table>
    </td>
  </tr>
  <tr><td colspan="2" height="8"></td></tr>
  <tr>
    <td colspan="2" align="center">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${bannerWidth}" style="width:${bannerWidth}px; border:1px solid ${bannerFrameBorderColor}; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          <td style="padding:0; line-height:0; font-size:0; mso-line-height-rule:exactly;"><img src="${safeBannerImageSrc}" width="${bannerWidth}" border="0" style="display:block; width:${bannerWidth}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt=""></td>
        </tr>
      </table>
    </td>
  </tr>
  <tr><td colspan="2" height="12"></td></tr>
  <tr>
    <td colspan="2" align="center">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="center" style="text-align:center; margin:0 auto; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>${getLogosHtml()}</tr>
      </table>
    </td>
  </tr>
  ${getComplianceHtml()}
</table>`;
}

function generateSignature() {
  const { values, isComplete } = validateSignatureValues(true);
  if (!isComplete) {
    setCopyButtonsVisibility(false);
    return;
  }

  document.getElementById("preview").innerHTML = buildSignatureHtml(values, "preview");
  setCopyButtonsVisibility(true);
}

document.addEventListener("DOMContentLoaded", () => {
  setCopyButtonsVisibility(false);
  SIGNATURE_FIELD_IDS.forEach((fieldId) => setFieldAlertVisibility(fieldId, false));
  SIGNATURE_FIELD_IDS.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", handleSignatureInputsChanged);
      input.addEventListener("change", handleSignatureInputsChanged);
    }
  });
});
