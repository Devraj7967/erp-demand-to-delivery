const formatSequence = (prefix, count) => {
  return `${prefix}-${String(count + 1).padStart(4, '0')}`;
};

export const buildNextOrderNumber = async (Model, field, prefix, filters = {}) => {
  const totalDocuments = await Model.countDocuments(filters);
  return formatSequence(prefix, totalDocuments);
};
