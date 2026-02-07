export type VCFContact = {
  name: string;
  phone: string;
};

/**
 * Parse a VCF (vCard) file content and extract contacts
 */
export function parseVCF(vcfContent: string): VCFContact[] {
  const contacts: VCFContact[] = [];
  const vcards = vcfContent.split("END:VCARD");

  for (const vcard of vcards) {
    if (!vcard.includes("BEGIN:VCARD")) continue;

    let name = "";
    let phone = "";

    // Extract name (FN or N field)
    const fnMatch = vcard.match(/FN[^:]*:(.+)/i);
    if (fnMatch) {
      name = fnMatch[1].trim();
    } else {
      const nMatch = vcard.match(/^N[^:]*:([^;]*);([^;]*)/im);
      if (nMatch) {
        name = `${nMatch[2]} ${nMatch[1]}`.trim();
      }
    }

    // Extract phone (TEL field - get the first one)
    const telMatch = vcard.match(/TEL[^:]*:(.+)/i);
    if (telMatch) {
      phone = telMatch[1].trim().replace(/[^\d+]/g, "");
    }

    if (name && phone) {
      contacts.push({ name, phone });
    }
  }

  // Deduplicate by phone
  const uniqueMap = new Map<string, VCFContact>();
  for (const c of contacts) {
    uniqueMap.set(c.phone, c);
  }

  return Array.from(uniqueMap.values());
}
