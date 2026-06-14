export const buildVendorPayload = (payload) => ({
  vendorName: payload.vendorName?.trim(),
  contactPerson: payload.contactPerson?.trim() || '',
  phone: payload.phone?.trim() || '',
  email: payload.email?.trim() || '',
  address: payload.address?.trim() || ''
});

