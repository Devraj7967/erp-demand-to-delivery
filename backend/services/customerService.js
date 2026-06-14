export const buildCustomerPayload = (payload) => ({
  name: payload.name?.trim(),
  phone: payload.phone?.trim() || '',
  email: payload.email?.trim() || '',
  address: payload.address?.trim() || ''
});

