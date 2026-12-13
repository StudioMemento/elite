export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number,b: number,p: number) => a+(b-a)*p;
export const ease = (a:number,b:number,n:number) => {
  const x = clamp((n-a)/(b-a));
  return x*x*(3-2*x);
};
export const wrap = (i:number,total:number) => (i%total+total)%total;
export const num = (n:number) => String(n).padStart(2,"0");
