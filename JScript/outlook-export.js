function buildNameRoleTableHtml(params) {
  const { name, role, width } = params;
  const safeRole = escapeHtml(role);
  const roleHtml = safeRole
    ? `<p style="margin:1px 0 2px 0; font-size:13px; color:#0F846B; font-style:italic; font-weight:700; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeRole}</p>`
    : `<p style="margin:0 0 4px 0; font-size:1px; line-height:1px;">&nbsp;</p>`;

  return `<table cellpadding="0" cellspacing="0" border="0" width="${width}" style="width:${width}px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif; color:#1f1f1f; line-height:1.25; background:#ffffff; border-collapse:collapse;">
    <tr>
      <td style="padding:0;">
        <p style="margin:0; font-size:16px; font-weight:700; color:#111; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${escapeHtml(name)}</p>
        ${roleHtml}
      </td>
    </tr>
  </table>`;
}

async function buildNameRoleImageDataUrl(params) {
  if (typeof html2canvas !== "function") {
    throw new Error("html2canvas est introuvable.");
  }

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.background = "#ffffff";
  host.innerHTML = buildNameRoleTableHtml(params);
  document.body.appendChild(host);

  try {
    const scale = 2;
    const canvas = await html2canvas(host.firstElementChild, {
      scale,
      useCORS: true,
      backgroundColor: "#ffffff"
    });

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: Math.round(canvas.width / scale),
      height: Math.round(canvas.height / scale)
    };
  } finally {
    document.body.removeChild(host);
  }
}

function getOutlookLogosHtml() {
  return (window.SIGNATURE_CONFIG.logos || []).map((logo, index) => {
    const safeHref = getSafeHttpUrl(logo.href);
    const safeSrc = getSafeImageUrl(logo.src);
    const safeAlt = escapeHtml(logo.alt || "");
    const defaultWidth = Number(logo.width) > 0 ? Number(logo.width) : 40;
    const alignedWidth = index < 4 ? Math.max(defaultWidth, 52) : defaultWidth;
    const logoImage = `<img src="${safeSrc}" width="${alignedWidth}" border="0" style="display:block; width:${alignedWidth}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt="${safeAlt}">`;
    const logoMarkup = Boolean(window.SIGNATURE_CONFIG.enableLogoLinks) && safeHref !== "#"
      ? `<a href="${safeHref}" target="_blank" style="text-decoration:none;">${logoImage}</a>`
      : logoImage;
    return `<td align="center" valign="middle" style="padding:0 20px; vertical-align:middle; white-space:nowrap; line-height:0; font-size:0;">${logoMarkup}</td>`;
  }).join("");
}

function getOutlookContactIconHtml(type, alt) {
  return getContactIconHtml(type, alt, 20);
}

function buildOutlookSignatureHtml(params) {
  const { nameRoleImageSrc, nameRoleWidth, nameRoleHeight, address, email, phone, cleanPhone, primaryLogo } = params;
  const metrics = getLayoutMetrics("outlook");
  const { layoutWidth, leftWidth, rightWidth } = getSignatureColumnWidths("outlook");
  const primaryLogoInnerTopPadding = Number(metrics.primaryLogoInnerTopPadding) || 6;
  const bannerWidth = Number(window.SIGNATURE_CONFIG.outlookBannerFrameWidth) || layoutWidth;
  const safeBannerImageSrc = getSafeImageUrl(window.SIGNATURE_CONFIG.bannerImageSrc);
  const bannerFrameBorderColor = escapeHtml(window.SIGNATURE_CONFIG.bannerFrameBorderColor || "#e6e6e6");
  const safeAddress = escapeHtml(address);
  const isPrimaryLogoLinkEnabled = Boolean(window.SIGNATURE_CONFIG.enablePrimaryLogoLink) && primaryLogo.href !== "#";
  const primaryLogoImageHtml = `<img src="${primaryLogo.src}" width="${primaryLogo.width}" border="0" style="display:block; width:${primaryLogo.width}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt="${primaryLogo.alt}">`;
  const primaryLogoHtml = isPrimaryLogoLinkEnabled
    ? `<a href="${primaryLogo.href}" target="_blank" style="text-decoration:none;">${primaryLogoImageHtml}</a>`
    : primaryLogoImageHtml;

  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${layoutWidth}" style="width:${layoutWidth}px; font-family:'Futura Medium', Futura, Arial, Helvetica, 'Trebuchet MS', sans-serif; color:#1f1f1f; line-height:1.25; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; table-layout:fixed;">
    <tr>
      <td width="${leftWidth}" valign="top" align="left" style="width:${leftWidth}px; padding:${metrics.outlookTopPadding}px ${metrics.logoCellPaddingRight}px 0 ${metrics.logoInsetLeft}px; text-align:left; vertical-align:top;">
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="left" width="${metrics.primaryLogoBoxWidth}" height="${metrics.primaryLogoBoxHeight}" style="width:${metrics.primaryLogoBoxWidth}px; height:${metrics.primaryLogoBoxHeight}px; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
          <tr>
            <td align="center" valign="middle" style="text-align:center; vertical-align:middle; padding-top:${primaryLogoInnerTopPadding}px;">${primaryLogoHtml}</td>
          </tr>
        </table>
      </td>
      <td width="${rightWidth}" valign="top" style="width:${rightWidth}px; padding-top:${metrics.outlookNameRoleTopGap}px; padding-left:${metrics.contentCellPaddingLeft}px; vertical-align:top">
        <img src="${nameRoleImageSrc}" width="${nameRoleWidth}" height="${nameRoleHeight}" border="0" style="display:block; width:${nameRoleWidth}px; height:${nameRoleHeight}px; border:0;" alt="Nom et poste">
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${rightWidth - metrics.contentCellPaddingLeft}" style="width:${rightWidth - metrics.contentCellPaddingLeft}px; font-size:12px; color:#1f1f1f; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
          <tr>
            <td style="padding:0px ${metrics.contactIconGap}px 0px 0; vertical-align:middle; line-height:14px;">${getOutlookContactIconHtml("email", "Email")}</td>
            <td style="padding:0px 0; vertical-align:middle; line-height:14px;"><a href="mailto:${email}" style="text-decoration:none !important; color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; border-bottom:0 !important; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><span style="color:#1f1f1f !important; text-decoration:none !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; border-bottom:0 !important; font-weight:700; line-height:14px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><font color="#1f1f1f">${email}</font></span></a></td>
          </tr>
          <tr><td colspan="2" height="${metrics.outlookRowGap}" style="font-size:1px; line-height:1px;">&nbsp;</td></tr>
          <tr>
            <td style="padding:0px ${metrics.contactIconGap}px 0px 0; vertical-align:middle; line-height:14px;">${getOutlookContactIconHtml("phone", "Telephone")}</td>
            <td style="padding:0px 0; vertical-align:middle; line-height:14px;"><a href="tel:${cleanPhone}" style="text-decoration:none !important; color:#1f1f1f !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; border-bottom:0 !important; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><span style="color:#1f1f1f !important; text-decoration:none !important; mso-style-priority:100 !important; -webkit-text-fill-color:#1f1f1f !important; border-bottom:0 !important; font-weight:700; line-height:14px; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;"><font color="#1f1f1f">${phone}</font></span></a></td>
          </tr>
          <tr><td colspan="2" height="${metrics.outlookRowGap}" style="font-size:1px; line-height:1px;">&nbsp;</td></tr>
          <tr>
            <td style="padding:0px ${metrics.contactIconGap}px 0px 0; vertical-align:middle; line-height:14px;">${getOutlookContactIconHtml("address", "Adresse")}</td>
            <td style="padding:0px 0; vertical-align:middle; line-height:14px; white-space:normal;"><span style="color:#1f1f1f; font-weight:700; line-height:14px; white-space:normal; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeAddress}</span></td>
          </tr>
          <tr>
            <td style="padding:0 ${metrics.contactIconGap}px 0 0;"></td>
            <td style="padding:0; vertical-align:top;">${getSocialIconsTableHtml()}</td>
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
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="center" width="${layoutWidth}" style="width:${layoutWidth}px; text-align:center; margin:0 auto; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
          <tr>${getOutlookLogosHtml()}</tr>
        </table>
      </td>
    </tr>
    ${getComplianceHtml()}
  </table>`;
}

async function copyHyperlinkSignatureForOutlook() {
  try {
    const outlookHtml = await generateOutlookSignatureHtmlFromForm();
    const copied = await copyHtmlToClipboard(outlookHtml);
    if (copied) {
      showToast("Signature Outlook copiée.", "success");
    } else {
      showToast("Copie automatique impossible. HTML disponible dans la console.", "warning");
      console.log(outlookHtml);
    }
  } catch (error) {
    console.error("Erreur copie Outlook:", error);
    showToast("Erreur lors de la préparation de la signature Outlook.", "error");
  }
}

async function generateOutlookSignatureHtmlFromForm() {
  if (typeof validateSignatureValues === "function") {
    const { isComplete } = validateSignatureValues(true);
    if (!isComplete) {
      throw new Error("Formulaire invalide.");
    }
  }

  const name = document.getElementById("name").value.trim();
  const role = document.getElementById("role").value.trim();
  const subsidiary = document.getElementById("subsidiary").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const formattedPhone = formatMadagascarPhoneForDisplay(phone);
  const cleanPhone = phone.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  const { address } = window.SIGNATURE_CONFIG;

  if (!name || !subsidiary || !email || !phone) {
    throw new Error("Nom, filiale, email et téléphone sont requis.");
  }

  const primaryLogo = getPrimaryLogoConfig(subsidiary);
  const { rightWidth } = getSignatureColumnWidths("outlook");
  const nameRole = await buildNameRoleImageDataUrl({ name, role, width: rightWidth - 12 });
  const outlookHtml = buildOutlookSignatureHtml({
    nameRoleImageSrc: nameRole.dataUrl,
    nameRoleWidth: nameRole.width,
    nameRoleHeight: nameRole.height,
    address,
    email: escapeHtml(email),
    phone: escapeHtml(formattedPhone),
    cleanPhone: escapeHtml(cleanPhone),
    primaryLogo
  });

  return normalizeSignatureHtmlForOutlook(outlookHtml);
}

window.generateOutlookSignatureHtmlFromForm = generateOutlookSignatureHtmlFromForm;
