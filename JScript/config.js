window.SIGNATURE_CONFIG = {
  address: "La Tour REDLAND, rue Ravoninahitriniarivo Ankorondrano . Antananarivo . Madagascar",
  assetVersion: "20260220",
  enableLogoLinks: false,
  enablePrimaryLogoLink: true,
  companyUrl: "https://www.sipromad.com/",
  bannerUrl: "#",
  bannerImageSrc: "https://tselatra.com/signature/banner.png?v=20260233",
  previewLayoutWidth: 760,
  outlookLayoutWidth: 760,
  previewBannerFrameWidth: 760,
  outlookBannerFrameWidth: 760,
  bannerFrameBorderColor: "#e6e6e6",
  layoutMetrics: {
    logoColumnWidth: 115,
    logoCellPaddingRight: 0,
    contentCellPaddingLeft: 20,
    previewTopPadding: 14,
    outlookTopPadding: 10,
    socialIndent: 30,
    primaryLogoBoxWidth: 112,
    primaryLogoBoxHeight: 112,
    primaryLogoInnerTopPadding: 10,
    contactIconGap: 6,
    outlookNameRoleTopGap: 1,
    outlookRowGap: 1,
    logoInsetLeft: 15,
  },
  contactIcons: {
    email: "https://tselatra.com/signature/mail.png?v=20260220",
    phone: "https://tselatra.com/signature/tel.png?v=20260220",
    address: "https://tselatra.com/signature/adresse.png?v=20260220"
  },
  socialIcons: [
    { name: "Facebook", href: "https://www.facebook.com/GroupeSipromad/", src: "https://tselatra.com/signature/facebook.png?v=20260220", size: 18 },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/groupe-sipromad-distribution-796bb6289/", src: "https://tselatra.com/signature/linkedin.png?v=20260220", size: 22 },
    { name: "Instagram", href: "https://www.instagram.com/groupesipromad/", src: "https://tselatra.com/signature/instagram.png?v=20260220", size: 20 },
    { name: "TikTok", href: "https://www.tiktok.com/@groupesipromad/", src: "https://tselatra.com/signature/tiktok.png?v=20260220", size: 18 }
  ],
  logos: [
    { href: "#", src: "https://tselatra.com/signature/aviation.png?v=20260220", width: 42, alt: "Aviation" },
    { href: "#", src: "https://tselatra.com/signature/distribution.png?v=20260220", width: 42, alt: "Distribution" },
    { href: "#", src: "https://tselatra.com/signature/immobilier.png?v=20260220", width: 40, alt: "Immobilier" },
    { href: "#", src: "https://tselatra.com/signature/industrie.png?v=20260220", width: 40, alt: "Industrie" },
    { href: "#", src: "https://tselatra.com/signature/gte.png?v=20260220", width: 65, alt: "GTE" },
    { href: "#", src: "https://tselatra.com/signature/mystore.png?v=20260220", width: 73, alt: "MyStore" },
    { href: "#", src: "https://tselatra.com/signature/silver.png?v=20260220", width: 65, alt: "Silver Wings" }
  ]
};

function sanitizeUrl(url, allowedProtocols, fallback = "#") {
  if (!url || typeof url !== "string") {
    return fallback;
  }

  const trimmed = url.trim();
  if (trimmed === "#") {
    return "#";
  }

  try {
    const parsed = new URL(trimmed, window.location.origin);
    return allowedProtocols.includes(parsed.protocol.toLowerCase()) ? parsed.href : fallback;
  } catch {
    return fallback;
  }
}

function getSafeHttpUrl(url, fallback = "#") {
  return sanitizeUrl(url, ["http:", "https:"], fallback);
}

function getSafeImageUrl(url) {
  return getSafeHttpUrl(url, "");
}

function getLayoutMetrics() {
  return window.SIGNATURE_CONFIG.layoutMetrics || {};
}

function getSignatureColumnWidths(mode = "preview") {
  const metrics = getLayoutMetrics(mode);
  const layoutWidth = Number(window.SIGNATURE_CONFIG[mode === "outlook" ? "outlookLayoutWidth" : "previewLayoutWidth"]) || 760;
  const logoColumnWidth = Number(metrics.logoColumnWidth) || 155;
  const logoCellPaddingRight = Number(metrics.logoCellPaddingRight) || 0;
  const leftWidth = logoColumnWidth + logoCellPaddingRight;
  const rightWidth = Math.max(320, layoutWidth - leftWidth);
  return { layoutWidth, leftWidth, rightWidth };
}

function getLogosHtml() {
  return (window.SIGNATURE_CONFIG.logos || []).map((logo) => {
    const safeHref = getSafeHttpUrl(logo.href);
    const safeSrc = getSafeImageUrl(logo.src);
    const safeAlt = escapeHtml(logo.alt || "");
    const logoImage = `<img src="${safeSrc}" width="${logo.width}" border="0" style="display:block; border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic;" alt="${safeAlt}">`;
    const logoMarkup = Boolean(window.SIGNATURE_CONFIG.enableLogoLinks) && safeHref !== "#"
      ? `<a href="${safeHref}" target="_blank">${logoImage}</a>`
      : logoImage;
    return `<td align="center" valign="middle" style="padding:0 20px; vertical-align:middle; line-height:0; font-size:0;">${logoMarkup}</td>`;
  }).join("");
}

function getContactIconHtml(type, alt, size = 20) {
  const src = getSafeImageUrl(window.SIGNATURE_CONFIG.contactIcons[type]);
  return `<img src="${src}" width="${size}" height="${size}" border="0" style="display:block; width:${size}px; height:${size}px; min-width:${size}px; min-height:${size}px; max-width:${size}px; max-height:${size}px; vertical-align:middle; -ms-interpolation-mode:bicubic;" alt="${escapeHtml(alt)}">`;
}

function getSocialIconsTableHtml() {
  const items = (window.SIGNATURE_CONFIG.socialIcons || []).map((icon) => {
    const safeHref = getSafeHttpUrl(icon.href);
    const safeSrc = getSafeImageUrl(icon.src);
    const safeAlt = escapeHtml(icon.name || "Social");
    const iconSize = Number(icon.size) > 0 ? Number(icon.size) : 18;
    if (!safeSrc) {
      return "";
    }

    return `<td style="padding:4px 8px 4px 0; vertical-align:middle; white-space:nowrap; line-height:0; font-size:0;"><a href="${safeHref}" target="_blank" style="text-decoration:none; display:inline-block; line-height:0; font-size:0;"><img src="${safeSrc}" width="${iconSize}" height="${iconSize}" border="0" style="display:block; width:${iconSize}px; height:${iconSize}px; border:0; outline:none; text-decoration:none;" alt="${safeAlt}"></a></td>`;
  }).filter(Boolean).join("");

  return items
    ? `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:4px; white-space:nowrap; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;"><tr>${items}</tr></table>`
    : "";
}

function getPrimaryLogoConfig(subsidiary) {
  const baseLogo = {
    href: window.SIGNATURE_CONFIG.companyUrl,
    src: "https://tselatra.com/signature/sipromad.png?v=20260220",
    alt: "Logo SIPROMAD",
    width: 100
  };
  const extraPrimaryLogos = {
    Trapmad: { href: window.SIGNATURE_CONFIG.companyUrl, src: "https://tselatra.com/signature/Trapmad.png?v=20260220", alt: "Trapmad" },
    Spah: { href: window.SIGNATURE_CONFIG.companyUrl, src: "https://tselatra.com/signature/Spah.png?v=20260220", alt: "Spah" }
  };
  const logoIndexBySubsidiary = {
    Aviation: 0,
    Distribution: 1,
    Immobilier: 2,
    Industrie: 3,
    Gte: 4,
    MyStore: 5,
    "Silver Wings": 6
  };

  if (extraPrimaryLogos[subsidiary]) {
    const extraPrimaryLogo = extraPrimaryLogos[subsidiary];
    return {
      href: getSafeHttpUrl(extraPrimaryLogo.href),
      src: getSafeImageUrl(extraPrimaryLogo.src),
      alt: escapeHtml(extraPrimaryLogo.alt || subsidiary),
      width: baseLogo.width
    };
  }

  const partnerLogo = window.SIGNATURE_CONFIG.logos[logoIndexBySubsidiary[subsidiary]];
  if (!partnerLogo) {
    return {
      href: getSafeHttpUrl(baseLogo.href),
      src: getSafeImageUrl(baseLogo.src),
      alt: escapeHtml(baseLogo.alt),
      width: baseLogo.width
    };
  }

  return {
    href: getSafeHttpUrl(partnerLogo.href),
    src: getSafeImageUrl(partnerLogo.src),
    alt: escapeHtml(partnerLogo.alt || subsidiary),
    width: baseLogo.width
  };
}

function getComplianceHtml() {
  return `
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
      <br>Pensez à l'environnement avant d'imprimer cet email. / Please consider the environment before printing this email.
    </td>
  </tr>`;
}
