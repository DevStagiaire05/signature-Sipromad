function buildNameRoleTableHtml(params) {
    const { name, role } = params;
    const safeRole = escapeHtml(role);
    const roleHtml = safeRole
        ? `<p style="margin:1px 0 0 0; font-size:12px; color:#0F846B; font-style:italic; font-weight:700; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeRole}</p>`
        : "";
    return `<table cellpadding="0" cellspacing="0" border="0" width="430" style="font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif; color:#1f1f1f; line-height:1.25; background:#ffffff;">
  <tr>
    <td style="padding:0;">
      <p style="margin:0; font-size:15px; font-weight:700; color:#111; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${escapeHtml(name)}</p>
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
    host.style.padding = "0";
    host.style.margin = "0";
    host.innerHTML = buildNameRoleTableHtml(params);
    document.body.appendChild(host);

    try {
        const content = host.firstElementChild;
        const scale = 2;
        const canvas = await html2canvas(content, {
            scale,
            useCORS: true,
            backgroundColor: "#ffffff"
        });

        const dataUrl = canvas.toDataURL("image/png");
        const width = Math.round(canvas.width / scale);
        const height = Math.round(canvas.height / scale);
        return { dataUrl, width, height };
    } finally {
        document.body.removeChild(host);
    }
}

function buildAddressTableHtml(params) {
    const { address } = params;
    return `<table cellpadding="0" cellspacing="0" border="0" width="460" style="font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif; color:#1f1f1f; line-height:1.25; background:#ffffff;">
  <tr>
    <td style="padding:0 10px 0 0; width:30px; vertical-align:middle; line-height:0; mso-line-height-rule:exactly;">
      ${getContactIconHtml("address", "Adresse")}
    </td>
    <td style="padding:0; font-size:12px; color:#1f1f1f; font-weight:700; white-space:nowrap; vertical-align:middle; line-height:14px; mso-line-height-rule:exactly;">${escapeHtml(address)}</td>
  </tr>
</table>`;
}

async function buildAddressImageDataUrl(params) {
    if (typeof html2canvas !== "function") {
        throw new Error("html2canvas est introuvable.");
    }

    const host = document.createElement("div");
    host.style.position = "fixed";
    host.style.left = "-99999px";
    host.style.top = "0";
    host.style.background = "#ffffff";
    host.style.padding = "0";
    host.style.margin = "0";
    host.innerHTML = buildAddressTableHtml(params);
    document.body.appendChild(host);

    try {
        const content = host.firstElementChild;
        const scale = 2;
        const canvas = await html2canvas(content, {
            scale,
            useCORS: true,
            backgroundColor: "#ffffff"
        });

        const dataUrl = canvas.toDataURL("image/png");
        const width = Math.round(canvas.width / scale);
        const height = Math.round(canvas.height / scale);
        return { dataUrl, width, height };
    } finally {
        document.body.removeChild(host);
    }
}

function buildContactTextTableHtml(params) {
    const { text } = params;
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif; color:#1f1f1f; background:#ffffff;">
  <tr>
    <td style="padding:0; font-size:12px; line-height:14px; font-weight:700; color:#1f1f1f; white-space:nowrap;">${escapeHtml(text)}</td>
  </tr>
</table>`;
}

async function buildContactTextImageDataUrl(params) {
    if (typeof html2canvas !== "function") {
        throw new Error("html2canvas est introuvable.");
    }

    const host = document.createElement("div");
    host.style.position = "fixed";
    host.style.left = "-99999px";
    host.style.top = "0";
    host.style.background = "#ffffff";
    host.style.padding = "0";
    host.style.margin = "0";
    host.innerHTML = buildContactTextTableHtml(params);
    document.body.appendChild(host);

    try {
        const content = host.firstElementChild;
        const scale = 2;
        const canvas = await html2canvas(content, {
            scale,
            useCORS: true,
            backgroundColor: "#ffffff"
        });

        const cropTopPx = 0;
        const croppedCanvas = document.createElement("canvas");
        const croppedHeight = Math.max(1, canvas.height - (cropTopPx * scale));
        croppedCanvas.width = canvas.width;
        croppedCanvas.height = croppedHeight;

        const ctx = croppedCanvas.getContext("2d");
        ctx.drawImage(
            canvas,
            0,
            cropTopPx * scale,
            canvas.width,
            croppedHeight,
            0,
            0,
            canvas.width,
            croppedHeight
        );

        const dataUrl = croppedCanvas.toDataURL("image/png");
        const width = Math.round(croppedCanvas.width / scale);
        const height = Math.round(croppedCanvas.height / scale);
        return { dataUrl, width, height };
    } finally {
        document.body.removeChild(host);
    }
}

function getOutlookLogosHtml() {
    const logos = window.SIGNATURE_CONFIG.logos || [];
    const outlookWidthByIndex = {
        0: 52,
        1: 52,
        2: 52,
        3: 52
    };
    return logos
        .map((logo, index) => {
            const safeHref = getSafeHttpUrl(logo.href);
            const safeSrc = getSafeImageUrl(logo.src);
            const safeAlt = escapeHtml(logo.alt || "");
            const baseWidth = Number(logo.width) > 0 ? Number(logo.width) : 40;
            const forcedWidth = outlookWidthByIndex[index];
            const outlookWidth = Number(forcedWidth) > 0 ? Number(forcedWidth) : baseWidth;
            const isFirstFour = index < 4;
            const tdPadding = isFirstFour ? "2px 8px 0 8px" : "0 8px";
            const tdLineHeight = isFirstFour ? "1" : "0";
            const tdMsoLineRule = isFirstFour ? "at-least" : "exactly";
            const logoImage = `<img src="${safeSrc}" width="${outlookWidth}" border="0" style="display:block; width:${outlookWidth}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; mso-width-percent:0;" alt="${safeAlt}">`;
            const linksEnabled = Boolean(window.SIGNATURE_CONFIG.enableLogoLinks);
            const logoMarkup = linksEnabled && safeHref !== "#"
                ? `<a href="${safeHref}" target="_blank" style="text-decoration:none;">${logoImage}</a>`
                : logoImage;

            return `<td align="center" valign="middle" style="padding:${tdPadding}; vertical-align:middle; white-space:nowrap; line-height:${tdLineHeight}; font-size:0; mso-line-height-rule:${tdMsoLineRule};">${logoMarkup}</td>`;
        })
        .join("");
}

function buildOutlookSignatureHtml(params) {
    const {
        nameRoleImageSrc,
        nameRoleWidth,
        nameRoleHeight,
        address,
        email,
        phone,
        cleanPhone,
        primaryLogo
    } = params;
    const safeBannerImageSrc = getSafeImageUrl(window.SIGNATURE_CONFIG.bannerImageSrc);
    const outlookLayoutWidth = Number(window.SIGNATURE_CONFIG.outlookLayoutWidth) || 650;
    const outlookBannerFrameWidth = Number(window.SIGNATURE_CONFIG.outlookBannerFrameWidth) || outlookLayoutWidth;
    const bannerFrameBorderColor = escapeHtml(window.SIGNATURE_CONFIG.bannerFrameBorderColor || "#e6e6e6");
    // Allow wrapping: replacing spaces by &nbsp; forces the whole row to expand and breaks when forwarded.
    const safeAddress = escapeHtml(address);
    const isPrimaryLogoLinkEnabled = Boolean(window.SIGNATURE_CONFIG.enablePrimaryLogoLink) && primaryLogo.href !== "#";
    const primaryLogoImageHtml = `<img src="${primaryLogo.src}" width="${primaryLogo.width}" border="0" style="display:block; width:${primaryLogo.width}px; height:auto;" alt="${primaryLogo.alt}">`;
    const primaryLogoHtml = isPrimaryLogoLinkEnabled
        ? `<a href="${primaryLogo.href}" target="_blank" style="text-decoration:none;">${primaryLogoImageHtml}</a>`
        : primaryLogoImageHtml;
    return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${outlookLayoutWidth}" style="font-family:'Futura Medium', Futura, Arial, sans-serif, Helvetica , 'Trebuchet MS'; color:#1f1f1f; line-height:1.25; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
  <tr>
    <td width="127" valign="top" align="right" style="padding:0 2px 0 0; text-align:right;">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="right" width="112" height="112" style="width:112px; height:112px; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          <td height="14" style="height:14px; line-height:14px; font-size:1px;">&nbsp;</td>
        </tr>
        <tr>
          <td align="center" valign="top" style="text-align:center; vertical-align:top;">
            ${primaryLogoHtml}
          </td>
        </tr>
      </table>
    </td>
    <td valign="top" style="padding-top:4px; padding-left:3px;">
      <img src="${nameRoleImageSrc}" width="${nameRoleWidth}" height="${nameRoleHeight}" border="0" style="display:block; border:0;" alt="Nom et poste">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation">
        <tr>
          <td height="1" style="height:1px; line-height:1px; font-size:1px;">&nbsp;</td>
        </tr>
      </table>
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="font-size:12px; color:#1f1f1f; margin-top:2px; line-height:14px; mso-line-height-rule:exactly; mso-table-lspace:0pt; mso-table-rspace:0pt; border-collapse:collapse;">
        <tr style="height:20px;">
          <td width="27" height="20" style="width:30px; height:20px; padding:1px 1px 0 0; vertical-align:middle; line-height:20px; mso-line-height-rule:exactly;">
            ${getContactIconHtml("email", "Email")}
          </td>
          <td height="20" style="height:20px; padding:0; vertical-align:middle; line-height:14px; mso-line-height-rule:exactly;">
            <a href="mailto:${email}" style="text-decoration:none !important; color:#1f1f1f !important; border-bottom:0 !important; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">
              <span style="color:#1f1f1f !important; text-decoration:none !important; border-bottom:0 !important; font-weight:700; line-height:14px; mso-line-height-rule:exactly; mso-style-priority:100; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${email}</span>
            </a>
          </td>
        </tr>
        <tr style="height:20px;">
          <td width="27" height="20" style="width:30px; height:20px; padding:1px 1px 0 0; vertical-align:middle; line-height:20px; mso-line-height-rule:exactly;">
            ${getContactIconHtml("phone", "Telephone")}
          </td>
          <td height="20" style="height:20px; padding:0; vertical-align:middle; line-height:14px; mso-line-height-rule:exactly;">
            <a href="tel:${cleanPhone}" style="text-decoration:none !important; color:#1f1f1f !important; border-bottom:0 !important; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">
              <span style="color:#1f1f1f !important; text-decoration:none !important; border-bottom:0 !important; font-weight:700; line-height:14px; mso-line-height-rule:exactly; mso-style-priority:100; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${phone}</span>
            </a>
          </td>
        </tr>
        <tr style="height:20px;">
          <td width="27" height="20" style="width:30px; height:20px; padding:1px 1px 0 0; vertical-align:middle; line-height:20px; mso-line-height-rule:exactly;">
            ${getContactIconHtml("address", "Adresse")}
          </td>
          <td height="20" style="height:20px; padding:0; vertical-align:middle; line-height:14px; white-space:normal; mso-line-height-rule:exactly;">
            <span style="color:#1f1f1f; font-weight:700; line-height:14px; mso-line-height-rule:exactly; white-space:normal; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">${safeAddress}</span>
          </td>
        </tr>
      </table>
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin:0;">
        <tr>
          <td width="27" style="width:27px; font-size:0; line-height:0;">&nbsp;</td>
          <td style="padding:0; vertical-align:top;">
            ${getSocialIconsTableHtml()}
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <tr><td colspan="2" height="8"></td></tr>

  <tr>
    <td colspan="2" align="center">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${outlookBannerFrameWidth}" style="width:${outlookBannerFrameWidth}px; border:1px solid ${bannerFrameBorderColor}; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          <td style="padding:0; line-height:0; font-size:0; mso-line-height-rule:exactly;">
            <img src="${safeBannerImageSrc}" width="${outlookBannerFrameWidth}" border="0" style="display:block; width:${outlookBannerFrameWidth}px; height:auto; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt="">
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <tr><td colspan="2" height="12"></td></tr>

  <tr>
    <td colspan="2" align="center">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" align="center" width="${outlookLayoutWidth}" style="width:${outlookLayoutWidth}px; text-align:center; margin:0 auto; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
        <tr>
          ${getOutlookLogosHtml()}
        </tr>
      </table>
    </td>
  </tr>

  <tr><td colspan="2" height="8"></td></tr>

  <tr>
    <td colspan="2">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
        <tr>
          <td style="padding:0; border-top:1px solid #CFCFCF; mso-border-top-alt:1px solid #CFCFCF; line-height:0; font-size:0;">&nbsp;</td>
        </tr>
      </table>
    </td>
  </tr>

  <tr><td colspan="2" height="6"></td></tr>

  <tr>
    <td colspan="2" style="font-size:10px; line-height:13px; color:#4B4B4B; font-style:italic; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">
      Les informations contenues dans ce message électronique et ses éventuelles pièces jointes sont destinées uniquement pour un ou plusieurs destinataires ou entités, et peuvent être confidentielles ou protégées par ailleurs par la loi. Si vous n'en êtes pas le destinataire, veuillez immédiatement informer l'expéditeur, détruire ce message, et veiller à ne pas le diffuser, le copier à un tiers, ou à en faire un usage quelconque.<br>
      The information contained in this electronic message and any attachments is intended for one or more specific individuals or entities, and may be confidential, proprietary, or otherwise protected by law. If you are not the intended recipient, please notify the sender immediately, delete this message and do not disclose, distribute, or copy it to any third party or otherwise use this message.
    </td>
  </tr>

  <tr><td colspan="2" height="4"></td></tr>

  <tr>
    <td colspan="2" style="font-size:11px; line-height:14px; color:#39FF14; font-style:italic; font-family:'Futura Medium', Futura, 'Trebuchet MS', Arial, Helvetica, sans-serif;">
       </br> Pensez à l'environnement avant d'imprimer cet email./ Please, consider the environnement before printing this email.
    </td>
  </tr>
</table>`;
}

async function copyHyperlinkSignatureForOutlook() {
    if (typeof validateSignatureValues === "function") {
        const { isComplete } = validateSignatureValues(true);
        if (!isComplete) {
            alert("Veuillez corriger les champs en erreur avant de copier.");
            return;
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
        alert("Nom, filiale, email et telephone sont requis.");
        return;
    }

    const primaryLogo = getPrimaryLogoConfig(subsidiary);

    try {
        const nameRole = await buildNameRoleImageDataUrl({
            name,
            role
        });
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

        const copied = await copyHtmlToClipboard(normalizeSignatureHtmlForOutlook(outlookHtml));
        if (copied) {
            showToast("Signature Outlook copi\u00e9e.", "success");
        } else {
            showToast("Copie automatique impossible. HTML dans la console.", "warning");
            console.log(outlookHtml);
        }
    } catch (error) {
        console.error("Erreur copie Outlook:", error);
        showToast("Erreur lors de la preparation de la signature Outlook.", "error");
    }
}
