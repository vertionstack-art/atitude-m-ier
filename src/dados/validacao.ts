export function cpfValido(valor: string) {
  const n = valor.replace(/\D/g, "");
  if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false;
  const digito = (ate: number) => {
    let soma = 0;
    for (let i = 0; i < ate; i++) soma += Number(n[i]) * (ate + 1 - i);
    return ((soma * 10) % 11) % 10;
  };
  return digito(9) === Number(n[9]) && digito(10) === Number(n[10]);
}

export function dataNascimentoValida(valor: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = new Date(`${valor}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(valor) && d.getTime() < Date.now() && d.getUTCFullYear() >= 1900;
}
