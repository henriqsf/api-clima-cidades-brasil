const descriptions = new Map([
  [0, 'Ceu limpo'],
  [1, 'Principalmente limpo'],
  [2, 'Parcialmente nublado'],
  [3, 'Nublado'],
  [45, 'Neblina'],
  [48, 'Neblina com geada'],
  [51, 'Garoa fraca'],
  [53, 'Garoa moderada'],
  [55, 'Garoa intensa'],
  [61, 'Chuva fraca'],
  [63, 'Chuva moderada'],
  [65, 'Chuva forte'],
  [71, 'Neve fraca'],
  [73, 'Neve moderada'],
  [75, 'Neve forte'],
  [80, 'Pancadas de chuva fracas'],
  [81, 'Pancadas de chuva moderadas'],
  [82, 'Pancadas de chuva fortes'],
  [95, 'Trovoadas'],
  [96, 'Trovoadas com granizo fraco'],
  [99, 'Trovoadas com granizo forte']
]);

export function describeWeatherCode(code) {
  return descriptions.get(Number(code)) ?? 'Condicao nao informada';
}
