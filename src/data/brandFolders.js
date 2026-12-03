/**
 * Brand id -> image folder inside `image/Perfume brands`.
 *
 * Kept in its own module (without require.context) so both the browser bundle
 * and Node audit scripts can import it.
 */
export const FOLDER_BY_BRAND_ID = {
  afnan: 'Afnan',
  'al-majed-oud': 'Al Majed Oud',
  assaf: 'Assaf',
  ibraq: 'Ibraq',
  'jean-antoine': 'Jean Antoine',
  match: 'Match',
  rasasi: 'Rasasi',
  reef: 'Reef',
  lattafa: 'Lattafa',
  'al-qurashi': 'Abdul Samad Al Qurashi',
  'al-mas': 'Al Mas Perfumes',
  'dkhoon-emirates': 'Dkhoon Emirates',
  amarah: 'Amarah',
  Laverne: 'Laverne',
  laverne: 'Laverne',
  lador: "L'ador",
  lithioo: 'Lithioo',
  'arabian-oud': 'Arabian Oud',
  armaf: 'Armaf',
  'al-khitam': 'Al Khitam',
  irth: 'Irth',
  jadayel: 'Jadayel',
  'lady-sukoon': 'Lady Sukoon',
  prestige: 'Prestige',
  'arabiyat-prestige': 'arabiyat prestige',
  'laura-mars': 'Laura Mars',
  other: 'Other',
};

export default FOLDER_BY_BRAND_ID;
