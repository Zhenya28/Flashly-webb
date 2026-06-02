const uzupelnijZero = (wartosc) => String(wartosc).padStart(2, '0');

export const dataISO = (data = new Date()) => {
  const rok = data.getFullYear();
  const miesiac = uzupelnijZero(data.getMonth() + 1);
  const dzien = uzupelnijZero(data.getDate());

  return `${rok}-${miesiac}-${dzien}`;
};
