const DEFAULT_GENDER = 'Unisex';

const CATEGORY_RULES = [
  {
    keys: ['quan ao', 'quan ao the thao'],
    ranges: [
      { min: 1, max: 10, gender: 'Nam' },
      { min: 11, max: 20, gender: 'Nữ' }
    ]
  },
  {
    keys: ['giay the thao', 'giay'],
    ranges: [
      { min: 1, max: 5, gender: 'Nam' },
      { min: 6, max: 10, gender: 'Nữ' }
    ]
  }
];

const KEYWORD_RULES = [
  { regex: /\b(nam|men|male)\b/, gender: 'Nam' },
  { regex: /\b(nu|women|female)\b/, gender: 'Nữ' }
];

const normalizeText = (text = '') =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const expandKey = (key) => {
  const normalized = key.replace(/\s+/g, ' ').trim();
  const noSpaces = normalized.replace(/\s+/g, '');
  return [
    normalized,
    normalized.replace(/\s+/g, '-'),
    normalized.replace(/\s+/g, '_'),
    noSpaces
  ];
};

const expandedCategoryRules = CATEGORY_RULES.map((rule) => ({
  ...rule,
  variants: Array.from(
    new Set(rule.keys.flatMap((key) => expandKey(key)))
  ).map((variant) => normalizeText(variant))
}));

const KEYWORD_RULES_NORMALIZED = KEYWORD_RULES.map((rule) => ({
  ...rule,
  regex: new RegExp(rule.regex, 'i')
}));

const extractSequenceNumber = (product, variants = []) => {
  const sources = [];

  if (product?.Ten) sources.push(product.Ten);
  if (product?.ID_SanPham) sources.push(product.ID_SanPham);
  if (product?.Loai) sources.push(product.Loai);

  if (Array.isArray(product?.BienThes)) {
    product.BienThes.forEach((variant) => {
      if (variant?.ID_BienThe) sources.push(variant.ID_BienThe);
      const images =
        []
          .concat(variant?.Anh || [])
          .concat(variant?.Anhs || [])
          .concat(variant?.anh || []);
      images.forEach((img) => {
        if (img?.TenAnh) sources.push(img.TenAnh);
      });
    });
  }

  for (const source of sources) {
    if (!source) continue;
    const normalizedSource = normalizeText(String(source));
    if (
      variants.length &&
      !variants.some((variant) => normalizedSource.includes(variant))
    ) {
      continue;
    }
    const match = normalizedSource.match(/(\d{1,3})/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }

  return null;
};

const inferFromCategory = (product, normalizedText) => {
  for (const rule of expandedCategoryRules) {
    const matchesCategory = rule.variants.some((variant) =>
      normalizedText.includes(variant)
    );
    if (!matchesCategory) continue;

    const sequenceNumber = extractSequenceNumber(product, rule.variants);
    if (sequenceNumber == null) {
      return DEFAULT_GENDER;
    }

    const matchedRange = rule.ranges.find((range) => {
      const min = range.min ?? 1;
      const max = range.max ?? Number.MAX_SAFE_INTEGER;
      return sequenceNumber >= min && sequenceNumber <= max;
    });

    return matchedRange ? matchedRange.gender : DEFAULT_GENDER;
  }

  return null;
};

const determineGender = (product = {}) => {
  const currentGender = product.GioiTinh;
  if (currentGender && ['Nam', 'Nữ', 'Unisex'].includes(currentGender)) {
    return currentGender;
  }

  const normalizedText = normalizeText(`${product.Ten || ''} ${product.Loai || ''}`);

  for (const rule of KEYWORD_RULES_NORMALIZED) {
    if (rule.regex.test(normalizedText)) {
      return rule.gender;
    }
  }

  const categoryGender = inferFromCategory(product, normalizedText);
  if (categoryGender) {
    return categoryGender;
  }

  return DEFAULT_GENDER;
};

module.exports = {
  determineGender
};

