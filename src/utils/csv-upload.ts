export interface ColumnValidationResult {
  isValid: boolean;
  missingRequired: string[];
  suggestedMapping: Record<string, string>;
  allHeaders: string[];
}

export interface RequiredColumns {
  email: boolean;
  linkedinUrl: boolean;
}

export function validateAndMapCsvHeaders(
  csvHeaders: string[],
  requiredColumns: RequiredColumns
): ColumnValidationResult {
  const missingRequired: string[] = [];
  const suggestedMapping: Record<string, string> = {};
  let isValid = true;

  const normalizeHeader = (header: string) => header.toLowerCase().replace(/[^a-z0-9]/g, '');

  const normalizedCsvHeaders = csvHeaders.map(normalizeHeader);

  if (requiredColumns.email) {
    if (!normalizedCsvHeaders.includes('email')) {
      // Look for common email-related headers for suggestions
      const emailSuggestions = ['emailaddress', 'contactemail', 'workemail'];
      const foundSuggestion = emailSuggestions.find(s => normalizedCsvHeaders.includes(s));
      if (foundSuggestion) {
        suggestedMapping['email'] = csvHeaders[normalizedCsvHeaders.indexOf(foundSuggestion)];
      } else {
        missingRequired.push('email');
        isValid = false;
      }
    } else {
      // If 'email' is present, ensure it's mapped to itself
      suggestedMapping['email'] = 'email';
    }
  }

  if (requiredColumns.linkedinUrl) {
    if (!normalizedCsvHeaders.includes('linkedinurl')) {
      // Look for common LinkedIn-related headers for suggestions
      const linkedinSuggestions = ['linkedinprofile', 'linkedinprofileurl', 'linkedin'];
      const foundSuggestion = linkedinSuggestions.find(s => normalizedCsvHeaders.includes(s));
      if (foundSuggestion) {
        suggestedMapping['linkedinUrl'] = csvHeaders[normalizedCsvHeaders.indexOf(foundSuggestion)];
      } else {
        missingRequired.push('linkedinUrl');
        isValid = false;
      }
    } else {
      // If 'linkedinUrl' is present, ensure it's mapped to itself
      suggestedMapping['linkedinUrl'] = 'linkedinUrl';
    }
  }

  // Populate allHeaders with the original CSV headers
  const allHeaders = [...csvHeaders];

  return {
    isValid,
    missingRequired,
    suggestedMapping,
    allHeaders,
  };
}
